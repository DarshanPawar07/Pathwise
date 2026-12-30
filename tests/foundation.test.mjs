import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';

const origin = process.env.PATHWISE_TEST_API;
const instructorEmail = process.env.PATHWISE_TEST_INSTRUCTOR_EMAIL;
const adminEmail = process.env.PATHWISE_TEST_ADMIN_EMAIL;
const fixturePassword = process.env.PATHWISE_TEST_FIXTURE_PASSWORD;
const password = 'Pathwise-test-42!';
const refreshHeaders = { 'X-Pathwise-Refresh': '1' };

async function request(path, { method = 'GET', accessToken, headers, json, form } = {}) {
  return fetch(new URL('/api' + path, origin), {
    method,
    headers: {
      ...(json ? { 'Content-Type': 'application/json' } : {}),
      ...(accessToken ? { Authorization: 'Bearer ' + accessToken } : {}),
      ...headers,
    },
    body: json ? JSON.stringify(json) : form,
  });
}

async function register(roleName = 'Student') {
  const email = randomUUID() + '@example.test';
  const response = await request('/auth/register', {
    method: 'POST',
    json: { firstName: 'Test', lastName: 'Learner', email, password, confirmPassword: password, roleName },
  });
  assert.equal(response.status, 200);
  const account = await response.json();
  assert.equal(account.user.email, email);
  return { account, response, email };
}

async function login(email) {
  const response = await request('/auth/login', { method: 'POST', json: { email, password: fixturePassword } });
  assert.equal(response.status, 200);
  return response.json();
}

test('public signup cannot assign a privileged role and refresh tokens rotate', { skip: !origin }, async () => {
  const { account, response, email } = await register('Admin');
  assert.equal(account.user.roleName, 'Student');
  assert.equal(account.refreshToken, undefined);
  assert.match(response.headers.get('set-cookie'), /HttpOnly/i);
  const cookie = response.headers.get('set-cookie').split(';')[0];

  const invalid = await request('/auth/login', { method: 'POST', json: { email, password: 'invalid password' } });
  assert.equal(invalid.status, 401);
  assert.equal((await request('/auth/me', { accessToken: account.accessToken })).status, 200);
  assert.equal((await request('/admin/stats', { accessToken: account.accessToken })).status, 403);
  assert.equal((await request('/auth/refresh', { method: 'POST', headers: { Cookie: cookie } })).status, 401);

  const renew = () => request('/auth/refresh', { method: 'POST', headers: { ...refreshHeaders, Cookie: cookie } });
  const results = await Promise.all([renew(), renew()]);
  assert.deepEqual(results.map(result => result.status).sort(), [200, 401]);
  const refreshed = results.find(result => result.ok);
  const nextCookie = refreshed.headers.get('set-cookie').split(';')[0];
  assert.notEqual(nextCookie, cookie);
  const renewed = await refreshed.json();
  assert.equal((await request('/auth/logout', { method: 'POST', accessToken: renewed.accessToken })).status, 204);
  assert.equal((await request('/auth/refresh', {
    method: 'POST', headers: { ...refreshHeaders, Cookie: nextCookie },
  })).status, 401);
});

test('instructor authoring, learner isolation and idempotent lesson completion', {
  skip: !origin || !instructorEmail || !fixturePassword,
}, async () => {
  const instructor = await login(instructorEmail);
  assert.equal(instructor.user.roleName, 'Instructor');
  const { account: learner } = await register();
  const { account: other } = await register();

  const title = 'Foundation smoke ' + randomUUID();
  const courseResponse = await request('/instructor/courses', {
    method: 'POST', accessToken: instructor.accessToken,
    json: { courseTitle: title, category: 'Mathematics', difficultyLevel: 'Beginner' },
  });
  assert.equal(courseResponse.status, 201);
  const course = await courseResponse.json();

  const catalog = await request('/courses?search=' + encodeURIComponent(title));
  assert.equal((await catalog.json()).totalCount, 0);
  const firstLesson = await request('/instructor/courses/' + course.id + '/lessons', {
    method: 'POST', accessToken: instructor.accessToken, json: { title: 'First lesson', lessonOrder: 1 },
  });
  assert.equal(firstLesson.status, 201);
  const lesson = await firstLesson.json();
  const draftLesson = await request('/instructor/courses/' + course.id + '/lessons', {
    method: 'POST', accessToken: instructor.accessToken, json: { title: 'Draft lesson', lessonOrder: 2 },
  });
  assert.equal(draftLesson.status, 201);
  const draft = await draftLesson.json();
  assert.equal((await request('/instructor/lessons/' + lesson.id + '/publish', {
    method: 'PATCH', accessToken: instructor.accessToken,
  })).status, 204);
  assert.equal((await request('/instructor/courses/' + course.id + '/publish', {
    method: 'PATCH', accessToken: instructor.accessToken,
  })).status, 204);
  const detail = await request('/courses/' + course.id);
  assert.equal(detail.status, 200);
  assert.deepEqual((await detail.json()).lessons.map(item => item.id), [lesson.id]);

  const imageBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jPioAAAAASUVORK5CYII=', 'base64');
  const imageForm = new FormData();
  imageForm.append('file', new Blob([imageBytes], { type: 'image/png' }), 'thumbnail.png');
  const uploadedImage = await request('/upload/image', { method: 'POST', accessToken: instructor.accessToken, form: imageForm });
  assert.equal(uploadedImage.status, 200);
  const image = await fetch(new URL((await uploadedImage.json()).url, origin));
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await image.arrayBuffer()), imageBytes);
  const invalidImage = new FormData();
  invalidImage.append('file', new Blob(['not a PNG image'], { type: 'image/png' }), 'thumbnail.png');
  assert.equal((await request('/upload/image', {
    method: 'POST', accessToken: instructor.accessToken, form: invalidImage,
  })).status, 400);

  const chunkSize = 4 * 1024 * 1024;
  const clip = Buffer.alloc(chunkSize + 11, 7);
  clip.fill(9, chunkSize);
  const lessonForm = new FormData();
  lessonForm.append('file', new Blob([clip], { type: 'video/mp4' }), 'range-test.mp4');
  lessonForm.append('materialType', 'Video');
  const lessonUpload = await request('/lessons/' + lesson.id + '/materials', {
    method: 'POST', accessToken: instructor.accessToken, form: lessonForm,
  });
  assert.equal(lessonUpload.status, 200);
  const storedMaterial = await lessonUpload.json();
  const materialsPath = storedMaterial.materialUrl.replace(/^\/api/, '');
  assert.equal((await request(materialsPath)).status, 401);
  assert.equal((await request(materialsPath, { accessToken: other.accessToken })).status, 404);
  assert.equal((await request(materialsPath, { accessToken: learner.accessToken })).status, 404);

  const quizCreated = await request('/instructor/courses/' + course.id + '/quizzes', {
    method: 'POST', accessToken: instructor.accessToken,
    json: { courseId: course.id, title: 'Fractions', passingScore: 70, attemptLimit: 1 },
  });
  assert.equal(quizCreated.status, 201, await quizCreated.clone().text());
  const quiz = await quizCreated.json();
  const questionRoute = '/instructor/quizzes/' + quiz.id + '/questions';
  const question = {
    questionText: 'What is half of 8?', questionType: 'MultipleChoice',
    orderIndex: 1, points: 1, answers: [
      { answerText: '4', isCorrect: true },
      { answerText: '2', isCorrect: false },
    ],
  };
  assert.equal((await request(questionRoute, {
    method: 'POST', accessToken: learner.accessToken, json: question,
  })).status, 403);
  assert.equal((await request(questionRoute, {
    method: 'POST', accessToken: instructor.accessToken, json: question,
  })).status, 200);

  const enroll = () => request('/courses/' + course.id + '/enroll', {
    method: 'POST', accessToken: learner.accessToken,
  });
  assert.equal((await enroll()).status, 200);
  assert.ok([400, 409].includes((await enroll()).status));
  const range = await request(materialsPath, {
    accessToken: learner.accessToken, headers: { Range: 'bytes=' + (chunkSize - 2) + '-' + (chunkSize + 2) },
  });
  assert.equal(range.status, 206);
  assert.equal(range.headers.get('content-range'), 'bytes ' + (chunkSize - 2) + '-' + (chunkSize + 2) + '/' + clip.length);
  assert.deepEqual(Buffer.from(await range.arrayBuffer()), Buffer.from([7, 7, 9, 9, 9]));

  const quizPath = '/quizzes/' + quiz.id;
  const start = accessToken => request(quizPath + '/start', { method: 'POST', accessToken });
  assert.equal((await start(learner.accessToken)).status, 404);
  assert.equal((await request('/instructor/quizzes/' + quiz.id + '/publish', {
    method: 'PATCH', accessToken: instructor.accessToken,
  })).status, 204);
  assert.equal((await start(other.accessToken)).status, 404);
  const listings = await request('/courses/' + course.id + '/quizzes', { accessToken: learner.accessToken });
  assert.equal(listings.status, 200);
  assert.ok((await listings.json()).some(item => item.id === quiz.id));
  const starts = await Promise.all([start(learner.accessToken), start(learner.accessToken)]);
  assert.deepEqual(starts.map(response => response.status), [200, 200]);
  const [session, resumed] = await Promise.all(starts.map(response => response.json()));
  assert.equal(session.id, resumed.id);
  const options = session.questions[0].options;
  assert.ok(options.every(option => Object.keys(option).sort().join(',') === 'id,text'));
  const payload = { sessionId: session.id, answers: [{
    questionId: session.questions[0].id, optionId: options.find(option => option.text === '4').id,
  }] };
  const submit = (accessToken, json = payload) => request(quizPath + '/submit', { method: 'POST', accessToken, json });
  assert.equal((await submit(other.accessToken)).status, 404);
  assert.equal((await submit(learner.accessToken, { ...payload, answers: [{ questionId: 0, optionId: 0 }] })).status, 400);
  const submissions = await Promise.all([submit(learner.accessToken), submit(learner.accessToken)]);
  assert.deepEqual(submissions.map(response => response.status), [200, 200]);
  const [score, replay] = await Promise.all(submissions.map(response => response.json()));
  assert.equal(score.score, 100);
  assert.equal(score.isPassed, true);
  assert.equal(score.id, replay.id);
  assert.equal((await start(learner.accessToken)).status, 409);
  const attempts = await request(quizPath + '/attempts', { accessToken: learner.accessToken });
  assert.deepEqual((await attempts.json()).map(attempt => attempt.id), [score.id]);

  const reviewQuizResponse = await request('/instructor/courses/' + course.id + '/quizzes', {
    method: 'POST', accessToken: instructor.accessToken,
    json: { courseId: course.id, title: 'Division review', passingScore: 70, topic: 'Division' },
  });
  assert.equal(reviewQuizResponse.status, 201);
  const reviewQuiz = await reviewQuizResponse.json();
  assert.equal((await request('/instructor/quizzes/' + reviewQuiz.id + '/questions', {
    method: 'POST', accessToken: instructor.accessToken, json: question,
  })).status, 200);
  assert.equal((await request('/instructor/quizzes/' + reviewQuiz.id + '/publish', {
    method: 'PATCH', accessToken: instructor.accessToken,
  })).status, 204);
  const reviewPath = '/quizzes/' + reviewQuiz.id;
  const reviewStart = await request(reviewPath + '/start', { method: 'POST', accessToken: learner.accessToken });
  assert.equal(reviewStart.status, 200);
  const reviewSession = await reviewStart.json();
  const reviewQuestion = reviewSession.questions[0];
  const reviewSubmit = await request(reviewPath + '/submit', {
    method: 'POST', accessToken: learner.accessToken, json: {
      sessionId: reviewSession.id, answers: [
        { questionId: reviewQuestion.id, optionId: reviewQuestion.options.find(option => option.text === '2').id },
      ],
    },
  });
  assert.equal(reviewSubmit.status, 200);
  assert.equal((await reviewSubmit.json()).isPassed, false);
  const insightsPath = '/courses/' + course.id + '/quiz-insights';
  const insights = await request(insightsPath, { accessToken: learner.accessToken });
  assert.equal(insights.status, 200);
  const insightsData = await insights.json();
  assert.equal(insightsData.submittedAssessments, 2);
  assert.deepEqual(insightsData.review.map(item => [item.quizId, item.score]), [[reviewQuiz.id, 0]]);
  assert.equal((await request(insightsPath, { accessToken: other.accessToken })).status, 404);

  const masteryRequest = await request('/learning-insights', { accessToken: learner.accessToken });
  assert.equal(masteryRequest.status, 200);
  const mastery = (await masteryRequest.json()).filter(item => item.courseId === course.id);
  assert.deepEqual(mastery.map(item => [item.topic, item.mastery, item.nextAction]),
    [['Division', 0, 'review'], [quiz.title, 100, 'continue']]);
  assert.deepEqual(await (await request('/learning-insights', { accessToken: other.accessToken })).json(), []);

  const questionInsightsPath = '/instructor/courses/' + course.id + '/question-insights';
  const readQuestionInsights = accessToken => request(questionInsightsPath, { accessToken });
  assert.equal((await readQuestionInsights(learner.accessToken)).status, 403);
  const retryStart = await request(reviewPath + '/start', { method: 'POST', accessToken: learner.accessToken });
  assert.equal(retryStart.status, 200);
  const retry = await retryStart.json();
  assert.equal((await request(reviewPath + '/submit', {
    method: 'POST', accessToken: learner.accessToken, json: { sessionId: retry.id, answers: [] },
  })).status, 200);
  const insufficient = await readQuestionInsights(instructor.accessToken);
  assert.equal(insufficient.status, 200);
  assert.equal((await insufficient.json()).status, 'insufficient');

  const participants = [];
  for (let index = 0; index < 2; index++) {
    const { account: participant } = await register();
    participants.push(participant.user.id);
    assert.equal((await request('/courses/' + course.id + '/enroll', {
      method: 'POST', accessToken: participant.accessToken,
    })).status, 200);
    const started = await request(reviewPath + '/start', { method: 'POST', accessToken: participant.accessToken });
    assert.equal(started.status, 200);
    const attempt = await started.json();
    const item = attempt.questions[0];
    assert.equal((await request(reviewPath + '/submit', {
      method: 'POST', accessToken: participant.accessToken, json: {
        sessionId: attempt.id, answers: [{ questionId: item.id, optionId: item.options.find(option => option.text === '2').id }],
      },
    })).status, 200);
  }
  const questionInsights = await readQuestionInsights(instructor.accessToken);
  assert.equal(questionInsights.status, 200);
  const report = await questionInsights.json();
  assert.equal(report.status, 'ready');
  assert.deepEqual(report.questions.map(item => [item.quizId, item.learners, item.correct, item.accuracy]),
    [[reviewQuiz.id, 3, 0, 0]]);
  assert.equal(report.questions[0].question, question.questionText);
  assert.ok(!Object.hasOwn(report.questions[0], 'userId'));

  const batchPath = '/instructor/courses/' + course.id + '/batches';
  const createBatch = name => request(batchPath, {
    method: 'POST', accessToken: instructor.accessToken, json: { name },
  });
  assert.equal((await request(batchPath, { accessToken: learner.accessToken })).status, 403);
  const createdBatch = await createBatch('Weekend');
  assert.equal(createdBatch.status, 201);
  const batch = await createdBatch.json();
  assert.equal((await createBatch(' weekend ')).status, 409);
  const secondBatch = await createBatch('Evening');
  assert.equal(secondBatch.status, 201);
  const evening = await secondBatch.json();
  const add = (batchId, userId) => request(batchPath + '/' + batchId + '/members/' + userId, {
    method: 'PUT', accessToken: instructor.accessToken,
  });
  assert.equal((await add(batch.id, other.user.id)).status, 404);
  assert.deepEqual((await Promise.all([
    add(batch.id, learner.user.id), add(batch.id, learner.user.id),
  ])).map(result => result.status), [204, 204]);
  for (const userId of participants) assert.equal((await add(batch.id, userId)).status, 204);
  assert.equal((await add(evening.id, participants[0])).status, 204);
  const batches = await request(batchPath, { accessToken: instructor.accessToken });
  assert.equal(batches.status, 200);
  const comparisons = await batches.json();
  assert.deepEqual(comparisons.map(item => [item.name, item.memberCount, item.averageQuizScore]),
    [['Evening', 1, 0], ['Weekend', 3, 25]]);
  const scoped = await readQuestionInsights(instructor.accessToken + '');
  assert.equal(scoped.status, 200);
  const readBatch = id => request(questionInsightsPath + '?batchId=' + id, { accessToken: instructor.accessToken });
  assert.equal((await readBatch(batch.id)).status, 200);
  assert.equal((await (await readBatch(evening.id)).json()).status, 'insufficient');
  assert.equal((await readBatch(2147483647)).status, 404);
  assert.equal((await request(batchPath + '/' + batch.id + '/members/' + participants[0], {
    method: 'DELETE', accessToken: instructor.accessToken,
  })).status, 204);
  assert.equal((await (await readBatch(batch.id)).json()).status, 'insufficient');

  const studyPath = '/courses/' + course.id + '/study';
  assert.equal((await request(studyPath, { accessToken: other.accessToken })).status, 404);
  const studyResponse = await request(studyPath, { accessToken: learner.accessToken });
  assert.equal(studyResponse.status, 200);
  const study = await studyResponse.json();
  assert.equal(study.preferences, null);
  assert.deepEqual(study.revision.map(item => [item.quizId, item.dueOn]), [[reviewQuiz.id, study.today]]);
  const promptsPath = studyPath + '/revision/' + reviewQuiz.id + '/prompts';
  const prompts = await request(promptsPath, { accessToken: learner.accessToken });
  assert.equal(prompts.status, 200);
  const missedPrompts = await prompts.json();
  assert.deepEqual(missedPrompts.map(item => [item.text, Object.keys(item).sort()]),
    [[question.questionText, ['id', 'text']]]);
  assert.equal((await request(promptsPath, { accessToken: other.accessToken })).status, 404);
  if (process.env.PATHWISE_MOCK_AI === '1') {
    const explainPath = promptsPath + '/' + missedPrompts[0].id + '/explain';
    const explain = accessToken => request(explainPath, { method: 'POST', accessToken });
    assert.equal((await explain(other.accessToken)).status, 404);
    const explanation = await explain(learner.accessToken);
    assert.equal(explanation.status, 200);
    assert.equal((await explanation.json()).reply, 'Fixture answer.');
  }
  const flashcardsPath = '/courses/' + course.id + '/flashcards';
  const createdCard = await request(flashcardsPath, { method: 'POST', accessToken: learner.accessToken,
    json: { front: 'Dividend', back: 'The number being divided' } });
  assert.equal(createdCard.status, 200);
  const card = await createdCard.json();
  assert.equal((await request(flashcardsPath, { accessToken: other.accessToken })).status, 404);
  const calendar = () => request('/study/calendar', { accessToken: learner.accessToken });
  const dueNow = await calendar();
  assert.equal(dueNow.status, 200);
  assert.equal((await dueNow.json()).courses.find(item => item.courseId === course.id).cardsDue, 1);
  const rateCard = () => request(flashcardsPath + '/' + card.id + '/review', {
    method: 'POST', accessToken: learner.accessToken, json: { recalled: true, reviews: 0 },
  });
  assert.deepEqual((await Promise.all([rateCard(), rateCard()])).map(response => response.status).sort(), [204, 409]);
  assert.equal((await (await calendar()).json()).courses.find(item => item.courseId === course.id).cardsDue, 0);
  const settings = { minutesPerDay: 15, targetDate: study.today, weekdaysOnly: false };
  const savePlan = (accessToken, json = settings) => request(studyPath + '/preferences', {
    method: 'PUT', accessToken, json,
  });
  assert.equal((await savePlan(other.accessToken)).status, 404);
  assert.equal((await savePlan(learner.accessToken, { ...settings, minutesPerDay: 1 })).status, 400);
  assert.equal((await savePlan(learner.accessToken)).status, 204);
  const planned = await (await request(studyPath, { accessToken: learner.accessToken })).json();
  assert.deepEqual(planned.preferences, settings);
  assert.equal(planned.unscheduledMinutes, 20);
  assert.deepEqual(planned.days[0].blocks.map(item => [item.kind, item.id, item.minutes]), [['revision', reviewQuiz.id, 15]]);

  const due = planned.revision[0];
  const review = () => request(studyPath + '/revision/' + reviewQuiz.id + '/review', {
    method: 'POST', accessToken: learner.accessToken,
    json: { attemptId: due.attemptId, reviewCount: due.reviewCount, recalled: true },
  });
  const reviews = await Promise.all([review(), review()]);
  assert.deepEqual(reviews.map(result => result.status).sort(), [200, 409]);
  assert.equal((await reviews.find(result => result.ok).json()).intervalDays, 3);
  const updatedStudy = await (await request(studyPath, { accessToken: learner.accessToken })).json();
  assert.equal(updatedStudy.revision[0].reviewCount, 1);
  assert.ok(updatedStudy.revision[0].dueOn > updatedStudy.today);
  assert.deepEqual(updatedStudy.days[0].blocks.map(item => [item.kind, item.id, item.minutes]), [['lesson', lesson.id, 15]]);

  const complete = (id, accessToken) => request('/progress/lessons/' + id + '/complete', { method: 'POST', accessToken });
  assert.equal((await complete(lesson.id, other.accessToken)).status, 404);
  assert.equal((await complete(draft.id, learner.accessToken)).status, 404);
  const completions = await Promise.all([complete(lesson.id, learner.accessToken), complete(lesson.id, learner.accessToken)]);
  for (const result of completions) {
    assert.equal(result.status, 200);
    assert.equal((await result.json()).progress, 100);
  }
  const completedStudy = await (await request(studyPath, { accessToken: learner.accessToken })).json();
  assert.deepEqual(completedStudy.days, []);
  assert.equal(completedStudy.unscheduledMinutes, 0);

  const nextStart = await request(reviewPath + '/start', { method: 'POST', accessToken: learner.accessToken });
  assert.equal(nextStart.status, 200);
  const nextSession = await nextStart.json();
  assert.equal((await request(reviewPath + '/submit', {
    method: 'POST', accessToken: learner.accessToken, json: { sessionId: nextSession.id, answers: [] },
  })).status, 200);
  const rescheduled = await (await request(studyPath, { accessToken: learner.accessToken })).json();
  assert.equal(rescheduled.revision[0].dueOn, rescheduled.today);

  const progress = await request('/progress/courses', { accessToken: learner.accessToken });
  assert.equal(progress.status, 200);
  assert.equal((await progress.json())[0].completedLessons, 1);

  const analytics = await request('/instructor/analytics/courses', { accessToken: instructor.accessToken });
  assert.equal(analytics.status, 200);
  assert.equal((await analytics.json()).find(item => item.courseId === course.id).completedStudents, 1);
  const studentsRoute = '/instructor/courses/' + course.id + '/students';
  const students = await request(studentsRoute, { accessToken: instructor.accessToken });
  assert.equal(students.status, 200);
  assert.equal((await students.json()).find(item => item.userId === learner.user.id).completedLessons, 1);
  assert.equal((await request(studentsRoute, { accessToken: learner.accessToken })).status, 403);
});

test('admin can read database-backed platform totals', { skip: !origin || !adminEmail || !fixturePassword }, async () => {
  const admin = await login(adminEmail);
  assert.equal(admin.user.roleName, 'Admin');
  const response = await request('/admin/stats', { accessToken: admin.accessToken });
  assert.equal(response.status, 200);
  const stats = await response.json();
  assert.ok(Number.isInteger(stats.totalUsers) && stats.totalUsers >= 1);
  assert.ok(Number.isInteger(stats.totalEnrollments) && stats.totalEnrollments >= 0);
});

