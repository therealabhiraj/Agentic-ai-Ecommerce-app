'use client'

import { handleSignupUser } from "@/lib/features/user/userSlice";
import { useAppDispatch } from "@/lib/hooks";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useForm } from "react-hook-form";

interface Input{
    name:string,
    email:string,
    password:string,
    mobileNo:string,
    role:string

}

export default function page():React.JSX.Element {
    const {register,handleSubmit,formState:{errors},reset} = useForm<Input>({defaultValues:{name:"",email:"",password:"",mobileNo:"",role:"buyer"}})
    const dispatch = useAppDispatch()
    const router = useRouter()
    const [isSubmitting,setIsSubmitting] = useState(false)
    const [submitError,setSubmitError] = useState<string|null>(null)

    const onSubmit = async (data:Input)=>{
        setSubmitError(null)
        setIsSubmitting(true)
        try {
            const formData = {
                name: data.name.trim(),
                email: data.email.trim(),
                password: data.password.trim(),
                role: data.role.trim(),
                mobile_no: data.mobileNo.trim(),
                };
            const resultAction =await dispatch(handleSignupUser(formData as never))

            if(handleSignupUser.fulfilled.match(resultAction)){
                reset()
                router.push("/login")
            } else {
                setSubmitError(typeof resultAction.payload === "string" ? resultAction.payload : "Unable to create your account. Please try again.")
            }
        } catch (error) {
            console.error('Signup page signup error: ',error)
            setSubmitError(error instanceof Error ? error.message : "Unable to create your account. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }
    return(
        <main className="relative flex min-h-[calc(100vh-8rem)] items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 dark:bg-slate-950">
            <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-amber-200/50 blur-3xl dark:bg-amber-500/10" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-slate-300/60 blur-3xl dark:bg-slate-700/40" />
            <form onSubmit={handleSubmit(onSubmit)} className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 dark:border-slate-700 dark:bg-slate-900">
                <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 px-8 py-7 text-white">
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Join our community</p>
                    <h1 className="mt-2 text-3xl font-bold tracking-tight">Create your account</h1>
                    <p className="mt-2 text-sm text-slate-300">A few details and you’re ready to shop.</p>
                </div>
                <div className="space-y-5 p-8">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <label htmlFor="name" className="text-sm font-medium text-slate-700 dark:text-slate-200">Full name</label>
                            <input id="name" autoComplete="name" type="text" aria-invalid={Boolean(errors.name)} {...register("name",{required:"Enter your name"})} placeholder="Your name" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-red-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10"/>
                            {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="mobileNo" className="text-sm font-medium text-slate-700 dark:text-slate-200">Mobile number <span className="font-normal text-slate-400">(optional)</span></label>
                            <input id="mobileNo" autoComplete="tel" type="tel" {...register("mobileNo")} placeholder="Your mobile number" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-4 focus:ring-amber-100 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10"/>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-200">Email address</label>
                        <input id="email" autoComplete="email" type="email" aria-invalid={Boolean(errors.email)} {...register("email",{required:"Enter your email address"})} placeholder="you@example.com" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-red-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10"/>
                        {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-200">Password</label>
                        <input id="password" autoComplete="new-password" type="password" aria-invalid={Boolean(errors.password)} {...register("password",{required:"Create a password"})} placeholder="Create a password" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-amber-400 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-red-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10"/>
                        {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
                    </div>
                    <fieldset className="space-y-2">
                        <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">I’m joining as a</legend>
                        <div className="grid grid-cols-2 gap-3">
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 transition has-[:checked]:border-amber-400 has-[:checked]:bg-amber-50 dark:border-slate-700 dark:text-slate-200 dark:has-[:checked]:bg-amber-400/10">
                                <input type="radio" value="buyer" {...register("role")} className="accent-amber-500"/>
                                Buyer
                            </label>
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 transition has-[:checked]:border-amber-400 has-[:checked]:bg-amber-50 dark:border-slate-700 dark:text-slate-200 dark:has-[:checked]:bg-amber-400/10">
                                <input type="radio" value="seller" {...register("role")} className="accent-amber-500"/>
                                Seller
                            </label>
                        </div>
                    </fieldset>
                    {submitError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{submitError}</p>}
                    <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:cursor-not-allowed disabled:opacity-60">
                        {isSubmitting ? "Creating account..." : "Create account"}
                    </button>
                    <p className="text-center text-sm text-slate-600 dark:text-slate-300">
                        Already have an account?{" "}
                        <Link href="/login" className="font-semibold text-slate-900 underline decoration-amber-400 decoration-2 underline-offset-4 hover:text-amber-600 dark:text-white">
                            Sign in
                        </Link>
                    </p>
                </div>
            </form>
        </main>
    )
}

