import { Link } from 'react-router-dom';
import { Clock, Users, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { CourseResponse } from '@/types';

interface CourseCardProps {
  course: CourseResponse;
  linkTo?: string;
}

const LEVEL_VARIANT: Record<string, 'info' | 'warning' | 'success'> = {
  Beginner: 'success',
  Intermediate: 'warning',
  Advanced: 'info',
};

export function CourseCard({ course, linkTo }: CourseCardProps) {
  const href = linkTo || `/student/courses/${course.id}`;

  return (
    <Link to={href} className="block group">
      <Card className="overflow-hidden h-full border hover:border-primary/50 transition-colors">
        <div className="aspect-video bg-muted relative overflow-hidden">
          {course.thumbnailUrl ? (
            <img
              src={course.thumbnailUrl}
              alt={course.courseTitle}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 text-4xl">
              📚
            </div>
          )}
          <Badge
            variant={LEVEL_VARIANT[course.difficultyLevel] || 'secondary'}
            className="absolute top-2 left-2"
          >
            {course.difficultyLevel}
          </Badge>
        </div>
        <CardContent className="p-4 space-y-2">
          <h3 className="font-semibold text-sm line-clamp-2 leading-snug">{course.courseTitle}</h3>
          <p className="text-xs text-muted-foreground">by {course.instructorName}</p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {course.rating !== undefined && (
              <span className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                {course.rating.toFixed(1)}
              </span>
            )}
            {course.totalStudents !== undefined && (
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {course.totalStudents.toLocaleString()}
              </span>
            )}
            {course.estimatedDuration && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {course.estimatedDuration}
              </span>
            )}
          </div>
          <div className="flex items-center justify-between pt-1">
            <Badge variant="secondary" className="text-xs">{course.category}</Badge>
            <span className="text-xs font-semibold text-primary">
              {course.price === 0 ? 'Free' : course.price ? `$${course.price}` : 'Free'}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
