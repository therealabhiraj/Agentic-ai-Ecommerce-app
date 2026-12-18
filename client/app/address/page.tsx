"use client"
import "../globals.css"
import { handleAddAddress, handleGetMyAddress } from '@/lib/features/address/addressSlice';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';

interface Input{
    houseNo:string
    streetName:string 
    area:string
    state:string 
    pin:string

}

export default function Page() {
    const [selectedAddress,setSelectedAddress] = useState<string|null>(null)
    const router  = useRouter()
    const dispatch = useAppDispatch()
    const {addresses,isLoading,error} = useAppSelector(state => state.addresses)
    const {register,handleSubmit,formState:{errors},reset} = useForm<Input>({defaultValues:{houseNo:"",streetName:"",area:"",state:"",pin:""}})

    useEffect(()=>{
        const getAllAddresses = async() => {
            await dispatch(handleGetMyAddress())
        }

        getAllAddresses()
    },[dispatch])

    const createAddress = async(data:Input)=>{
        try {
            const formData = {
                houseNo:data.houseNo.trim(),
                streetName:data.streetName.trim() ,
                area:data.area.trim(),
                state:data.state.trim(),
                pin:Number(data.pin.trim())
            }
            const resultAction = await dispatch(handleAddAddress(formData as never))
            if(handleAddAddress.fulfilled.match(resultAction)){
                reset()
                console.log('Address added successfully')
            }
        } catch (error) {
            console.log(error)
        }
    }
  return (
     <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-600 dark:text-amber-400">Checkout</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">Delivery address</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300">Choose a saved address or add a new one.</p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Saved addresses</h2>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{addresses.length} saved</span>
              </div>
              {addresses.length > 0 ? (
                  <ul className="space-y-3">
                      {addresses.map((savedAddress) => (
                          <li key={savedAddress?._id}>
                              <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${selectedAddress === savedAddress._id ? "border-amber-400 bg-amber-50/70 ring-2 ring-amber-100 dark:bg-amber-400/10 dark:ring-amber-400/10" : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"}`}>
                                  <input
                                      type="radio"
                                      name="address"
                                      value={savedAddress._id}
                                      checked={selectedAddress === savedAddress._id}
                                      onChange={()=> setSelectedAddress(savedAddress._id)}
                                      className="mt-1 accent-amber-500"
                                  />
                                  <span className="text-sm leading-6 text-slate-700 dark:text-slate-200">
                                      <span className="block font-semibold text-slate-950 dark:text-white">{savedAddress.houseNo}, {savedAddress.streetName}</span>
                                      {savedAddress.area}, {savedAddress.state} {savedAddress.pin}
                                  </span>
                              </label>
                          </li>
                      ))}
                  </ul>
              ) : (
                  <p className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">No saved addresses yet. Add one to continue.</p>
              )}
              <button
                  className="mt-5 w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-44"
                  type="button"
                  disabled={!selectedAddress}
                  onClick={() => {
                      if (selectedAddress) router.push(`/cart?addressId=${encodeURIComponent(selectedAddress)}`);
                  }}
              >
                  Continue to cart
              </button>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Add a new address</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enter where you’d like your order delivered.</p>
              <form className="mt-5 space-y-4" onSubmit={handleSubmit(createAddress)}>
                  <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                          <label htmlFor="houseNo" className="text-sm font-medium text-slate-700 dark:text-slate-200">House / building</label>
                          <input id="houseNo" type="text" autoComplete="address-line1" {...register("houseNo",{required:"Enter a house or building number"})} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-red-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10" aria-invalid={Boolean(errors.houseNo)}/>
                          {errors.houseNo && <p className="text-xs text-red-600">{errors.houseNo.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                          <label htmlFor="streetName" className="text-sm font-medium text-slate-700 dark:text-slate-200">Street</label>
                          <input id="streetName" type="text" autoComplete="address-line2" {...register("streetName",{required:"Enter a street"})} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-red-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10" aria-invalid={Boolean(errors.streetName)}/>
                          {errors.streetName && <p className="text-xs text-red-600">{errors.streetName.message}</p>}
                      </div>
                      <div className="space-y-1.5 sm:col-span-2">
                          <label htmlFor="area" className="text-sm font-medium text-slate-700 dark:text-slate-200">Area / locality</label>
                          <input id="area" type="text" autoComplete="address-level3" {...register("area",{required:"Enter an area or locality"})} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-red-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10" aria-invalid={Boolean(errors.area)}/>
                          {errors.area && <p className="text-xs text-red-600">{errors.area.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                          <label htmlFor="state" className="text-sm font-medium text-slate-700 dark:text-slate-200">State</label>
                          <input id="state" type="text" autoComplete="address-level1" {...register("state",{required:"Enter a state"})} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-red-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10" aria-invalid={Boolean(errors.state)}/>
                          {errors.state && <p className="text-xs text-red-600">{errors.state.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                          <label htmlFor="pin" className="text-sm font-medium text-slate-700 dark:text-slate-200">PIN code</label>
                          <input id="pin" type="text" inputMode="numeric" autoComplete="postal-code" {...register("pin",{required:"Enter a PIN code"})} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100 aria-[invalid=true]:border-red-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:ring-amber-400/10" aria-invalid={Boolean(errors.pin)}/>
                          {errors.pin && <p className="text-xs text-red-600">{errors.pin.message}</p>}
                      </div>
                  </div>
                  {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">{String(error)}</p>}
                  <button type="submit" disabled={isLoading} className="w-full rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-white dark:hover:bg-slate-800">
                      {isLoading ? "Saving address..." : "Save address"}
                  </button>
              </form>
          </section>
      </div>
     </main>
  )
}

