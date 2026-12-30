import { useCallback, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";

type PlusOrder = { id: string; amountPaise: number; createdAt: string; paidAt?: string; refundedAt?: string };
type PlusStatus = {
  active: boolean;
  checkoutAvailable: boolean;
  courseTitle?: string;
  accessUntil?: string;
  amountPaise: number;
  accessDays: number;
  orders: PlusOrder[];
};
type CheckoutOrder = { id: string; keyId: string; orderId: string; amountPaise: number; currency: string };
type PaymentResult = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type Checkout = new (options: {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  handler: (payment: PaymentResult) => void;
  modal: { ondismiss: () => void };
}) => { open: () => void };

let checkoutScript: Promise<Checkout> | undefined;
function loadCheckout(): Promise<Checkout> {
  const browser = window as Window & { Razorpay?: Checkout };
  if (browser.Razorpay) return Promise.resolve(browser.Razorpay);
  checkoutScript ??= new Promise<Checkout>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    const fail = () => {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("Could not load Razorpay Checkout."));
    };
    const timeout = window.setTimeout(fail, 15000);
    script.onload = () => {
      window.clearTimeout(timeout);
      if (browser.Razorpay) resolve(browser.Razorpay);
      else fail();
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch((error: unknown) => {
    checkoutScript = undefined;
    throw error;
  });
  return checkoutScript;
}

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });
function errorMessage(error: unknown, fallback: string) {
  return isAxiosError<{ message?: string }>(error) ? error.response?.data?.message ?? fallback : fallback;
}

export default function PlusPage() {
  const [params] = useSearchParams();
  const id = params.get("courseId");
  return <CheckoutPage key={id ?? "plus"} courseId={id} />;
}

function CheckoutPage({ courseId }: { courseId: string | null }) {
  const query = courseId === null ? "" : "?courseId=" + encodeURIComponent(courseId);
  const [status, setStatus] = useState<PlusStatus>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const pending = useRef<{ order: CheckoutOrder; payment: PaymentResult } | null>(null);

  const refresh = useCallback(async () => {
    const { data } = await api.get<PlusStatus>("/plus" + query);
    setStatus(data);
    return data;
  }, [query]);
  useEffect(() => {
    void refresh().catch(() => setError("Could not load your Plus status."));
  }, [refresh]);

  async function confirm(order: CheckoutOrder, payment: PaymentResult) {
    pending.current = { order, payment };
    setNotice("Confirming payment with Razorpay…");
    try {
      const { data } = await api.post<{ state: string }>(`/plus/orders/${order.id}/verify`, {
        paymentId: payment.razorpay_payment_id,
        signature: payment.razorpay_signature,
      });
      if (data.state !== "pending") pending.current = null;
      setNotice(data.state === "paid" ? (courseId ? "Payment confirmed. You are enrolled." : "Payment confirmed. Your Plus pass is active.")
        : data.state === "refunded" ? "This payment was refunded." : "Payment confirmation is pending. Refresh status in a moment.");
      await refresh();
    } catch (cause) {
      setError(errorMessage(cause, "Confirmation is unavailable. If charged, refresh your status before starting another payment."));
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const Razorpay = await loadCheckout();
      const { data: order } = await api.post<CheckoutOrder>("/plus/orders" + query);
      new Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amountPaise,
        currency: order.currency,
        name: status?.courseTitle ?? "Pathwise Plus",
        handler: (payment) => { void confirm(order, payment); },
        modal: { ondismiss: () => setBusy(false) },
      }).open();
    } catch (cause) {
      setError(errorMessage(cause, "Could not open Razorpay Checkout."));
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-3xl font-bold">{courseId ? status?.courseTitle ?? "Course checkout" : "Pathwise Plus"}</h1>
        <p className="mt-2 text-muted-foreground">{courseId ? "Purchase access to this course." : "Get code explanations, debugging guidance, and progressive hints from Pathwise AI."}</p>
      </header>
      <div className="space-y-4 rounded-xl border border-border bg-card p-6">
        {status?.active ? (
          <>
            <p className="font-semibold">{courseId ? "You are enrolled" : "Plus is active"}</p>
            {status.accessUntil && <p>Access ends {date.format(new Date(status.accessUntil))}.</p>}
            <Button asChild><Link to={courseId ? "/student/courses/" + courseId : "/student/gus?mode=coding"}>{courseId ? "Open course" : "Open Coding Assistant"}</Link></Button>
          </>
        ) : status ? (
          <>
            {status.checkoutAvailable ? (
              <>
                <p className="text-xl font-semibold">{money.format(status.amountPaise / 100)} {!courseId && `for ${status.accessDays} days`}</p>
                <p className="text-sm text-muted-foreground">{courseId ? "One-time payment." : "One-time payment. Access expires automatically."}</p>
                <Button onClick={() => void checkout()} disabled={busy || pending.current !== null}>Pay with Razorpay</Button>
              </>
            ) : <p className="text-muted-foreground">Checkout is currently unavailable.</p>}
          </>
        ) : !error && <p role="status">Loading your Plus status…</p>}
        <Button variant="outline" disabled={busy} onClick={() => {
          setError("");
          if (pending.current) {
            setBusy(true);
            void confirm(pending.current.order, pending.current.payment);
          } else {
            void refresh().catch(() => setError("Could not refresh your Plus status."));
          }
        }}>Refresh status</Button>
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert" className="text-destructive">{error}</p>}
      </div>
      {!courseId && <Subscriptions />}
      {!!status?.orders.length && <div className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">Recent orders</h2>
        <ul className="divide-y">
          {status.orders.map(order => <li key={order.id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
            <span>{date.format(new Date(order.createdAt))}</span>
            <span>{money.format(order.amountPaise / 100)} · {order.refundedAt ? "Refunded" : order.paidAt ? "Paid" : "Pending"}</span>
          </li>)}
        </ul>
      </div>}
    </section>
  );
}

type Subscription = {
  id: string;
  status: string;
  cancelScheduled: boolean;
  amountPaise: number;
  totalCount: number;
  checkoutUrl?: string;
};

function Subscriptions() {
  const [data, setData] = useState<{ available: boolean; subscription?: Subscription | null }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    const result = await api.get<{ available: boolean; subscription?: Subscription | null }>("/plus/subscriptions");
    setData(result.data);
  }, []);
  useEffect(() => {
    void refresh().catch(() => setError("Could not load your subscription."));
  }, [refresh]);
  const current = data?.subscription;
  const terminal = current && ["cancelled", "completed", "expired"].includes(current.status);

  async function change(path: string) {
    setBusy(true);
    setError("");
    try {
      await api.post(path);
      await refresh();
    } catch (cause) {
      setError(errorMessage(cause, "Could not update your subscription."));
    } finally {
      setBusy(false);
    }
  }

  return <section className="space-y-3 rounded-xl border bg-card p-6">
    <h2 className="text-lg font-semibold">Monthly Plus subscription</h2>
    {current && <p>{money.format(current.amountPaise / 100)} per month for up to {current.totalCount} months · {current.status}</p>}
    {current?.cancelScheduled && <p>Renewal is scheduled to stop at the end of the billing period.</p>}
    {current?.checkoutUrl && <Button asChild><a href={current.checkoutUrl} target="_blank" rel="noreferrer">Continue to Razorpay</a></Button>}
    {data?.available && (!current || terminal) &&
      <Button onClick={() => void change("/plus/subscriptions")} disabled={busy}>Set up monthly billing</Button>}
    {current && !terminal && !current.cancelScheduled &&
      <Button variant="outline" onClick={() => void change(`/plus/subscriptions/${current.id}/cancel`)} disabled={busy}>
        {current.status === "created" ? "Cancel setup" : "Cancel subscription"}
      </Button>}
    {!data?.available && !current && <p className="text-muted-foreground">Monthly billing is currently unavailable.</p>}
    <Button variant="outline" disabled={busy} onClick={() => void refresh().catch(() => setError("Could not refresh the subscription."))}>Refresh subscription</Button>
    {error && <p role="alert">{error}</p>}
  </section>;
}
