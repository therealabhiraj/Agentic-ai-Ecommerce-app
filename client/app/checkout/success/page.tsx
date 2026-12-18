import Link from "next/link";

export default async function CheckoutSuccessPage({
    searchParams,
}: {
    searchParams: Promise<{ session_id?: string }>;
}) {
    const { session_id } = await searchParams;

    return (
        <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
            <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-12 dark:border-slate-700 dark:bg-slate-900">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-400">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-8 w-8" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
                    </svg>
                </div>
                <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-400">Checkout complete</p>
                <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">Thank you for your order!</h1>
                <p className="mx-auto mt-3 max-w-md leading-7 text-slate-600 dark:text-slate-300">Your payment is being confirmed. We’ll update your order as soon as it’s ready.</p>
                {session_id && (
                    <div className="mt-7 rounded-2xl bg-slate-50 p-4 text-left dark:bg-slate-800">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Order reference</p>
                        <p className="mt-1 break-all font-mono text-sm text-slate-800 dark:text-slate-200">{session_id}</p>
                    </div>
                )}
                <Link href="/" className="mt-8 inline-flex rounded-xl bg-amber-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-amber-300">
                    Continue shopping
                </Link>
            </section>
        </main>
    );
}