import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { CalendarDays, Sunrise, CalendarRange, CalendarCheck, CalendarPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { products } from '../../services/productService'
import { subscribe, plans, manage } from '../../services/subscriptionService'
import { useRemote, useAction } from '../../hooks/useRemote'
import {
  label,
  today,
  offsetDate,
  days,
  countDates,
  available,
  money,
  dateLabel,
  slotLabel,
} from '../../utils/format'
import { PageTitle, Result, Empty, Field, ErrorText, Status, Submit, Photo } from '../../components/UI'
import { AddressPicker } from './Addresses'
import { Slots } from './CheckoutPage'
import { Dialog, useConfirm } from '../../components/ConfirmDialog'

const frequencies = [
  ['DAILY', Sunrise, 'Every day'],
  ['ALTERNATE_DAY', CalendarRange, 'Every two days'],
  ['WEEKLY', CalendarCheck, 'Once a week'],
  ['CUSTOM', CalendarPlus, 'Choose weekdays'],
]
export function PlanList({ admin = false, query }) {
  const [edit, setEdit] = useState(null),
    confirm = useConfirm()
  const { run, busy } = useAction()
  function change(s, action, body) {
    return run(async () => {
      await manage(s.subscriptionId, action, body, admin)
      setEdit(null)
      query.refresh()
    }, 'Subscription updated')
  }
  function submit(e) {
    e.preventDefault()
    const value = e.currentTarget.elements.date.value
    change(edit.s, edit.action, edit.action === 'renew' ? { endDate: value } : { deliveryDate: value })
  }
  return (
    <>
      <Result query={query}>
        {(items) =>
          items.length ? (
            <div className="stack">
              {items.map((s) => {
                const active = s.subscriptionStatus === 'ACTIVE',
                  paused = s.subscriptionStatus === 'PAUSED'
                return (
                  <article className="panel plan-item" key={s.subscriptionId}>
                    <div className="split">
                      <h3>
                        {s.quantity} × {s.productName} · {label(s.subscriptionType)}
                      </h3>
                      <Status value={s.subscriptionStatus} />
                    </div>
                    {admin && (
                      <small>
                        Plan #{s.subscriptionId} · Customer #{s.userId}
                      </small>
                    )}
                    <p>
                      {dateLabel(s.startDate)} – {dateLabel(s.endDate)} · {slotLabel(s.deliverySlot)}
                    </p>
                    {s.deliveryDays.length > 0 && <p>{s.deliveryDays.map(label).join(', ')}</p>}
                    {active && (
                      <p>
                        <b>Next delivery</b> · {dateLabel(s.nextDeliveryDate)}
                      </p>
                    )}
                    <p>{s.deliveryAddress}</p>
                    <p>
                      {money(s.costPerDelivery)} per delivery · {money(s.estimatedRemainingCost)} estimated
                      remaining
                    </p>
                    {!!s.skips.length && (
                      <small>Skipped dates · {s.skips.map((d) => dateLabel(d)).join(', ')}</small>
                    )}
                    <div className="actions mt-3">
                      {(active || paused) && (
                        <button
                          className="btn small outline"
                          disabled={busy}
                          onClick={() => change(s, active ? 'pause' : 'resume')}
                        >
                          {active ? 'Pause' : 'Resume'}
                        </button>
                      )}
                      {active && (
                        <button className="text-link" onClick={() => setEdit({ s, action: 'skip' })}>
                          Skip a delivery
                        </button>
                      )}
                      {s.subscriptionStatus !== 'CANCELLED' && (
                        <button className="text-link" onClick={() => setEdit({ s, action: 'renew' })}>
                          Renew
                        </button>
                      )}
                      {(active || paused) && (
                        <button
                          className="text-link danger-text"
                          onClick={async () => {
                            if (
                              await confirm(
                                'Cancel subscription?',
                                'This ends future deliveries. Already placed orders remain active.',
                                'Cancel subscription',
                              )
                            )
                              change(s, 'cancel')
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <Empty
              title={admin ? 'No subscriptions yet' : 'No milk plans yet'}
              detail={
                admin
                  ? 'New subscription orders will appear here.'
                  : 'Choose a plan to schedule your first delivery.'
              }
            />
          )
        }
      </Result>
      {edit && (
        <Dialog
          title={edit.action === 'renew' ? 'Extend subscription' : 'Skip a delivery'}
          close={() => setEdit(null)}
        >
          <form className="stack" onSubmit={submit}>
            <Field
              required
              name="date"
              label={edit.action === 'renew' ? 'New end date' : 'Scheduled delivery date'}
              type="date"
              min={
                edit.action === 'renew'
                  ? [today(), offsetDate(edit.s.endDate, 1)].sort().pop()
                  : [today(), edit.s.nextDeliveryDate].sort().pop()
              }
              max={edit.action === 'skip' ? edit.s.endDate : undefined}
              defaultValue={edit.action === 'skip' ? edit.s.nextDeliveryDate : undefined}
            />
            <Submit busy={busy}>Confirm {edit.action === 'renew' ? 'renewal' : 'skip'}</Submit>
          </form>
        </Dialog>
      )}
    </>
  )
}
export default function SubscriptionPage() {
  const { user, admin } = useAuth(),
    [search] = useSearchParams()
  const { state } = useLocation()
  const draft = state?.plan
  const list = useRemote(() => plans(false), [], !!user && !admin)
  const milk = useRemote(async () =>
    (await products({ available: true })).filter((p) => p.category.categoryName.toLowerCase() === 'milk'),
  )
  const [type, setType] = useState(draft?.type ?? 'DAILY')
  const [id, setId] = useState(draft?.id ?? search.get('product') ?? '')
  const [qty, setQty] = useState(draft?.qty ?? 1)
  const [chosen, setChosen] = useState(draft?.chosen ?? [])
  const [start, setStart] = useState(draft?.start ?? today())
  const [end, setEnd] = useState(draft?.end ?? offsetDate(today(), 29))
  const [slot, setSlot] = useState(draft?.slot ?? 'MORNING')
  const [address, setAddress] = useState(null),
    [error, setError] = useState('')
  const { busy, run } = useAction()
  const selected = milk.data?.find((item) => String(item.productId) === id)
  const p = selected || milk.data?.[0]
  const unavailable = !!id && !selected
  const count = countDates(start, end, type, chosen)
  function submit(e) {
    e.preventDefault()
    if (unavailable || !address || !count || !p) {
      setError(
        unavailable
          ? 'Choose an available milk product.'
          : !address
            ? 'Select a delivery address.'
            : 'Select at least one valid delivery day.',
      )
      return
    }
    setError('')
    run(async () => {
      await subscribe({
        productId: p.productId,
        addressId: address.addressId,
        quantity: Number(qty),
        subscriptionType: type,
        startDate: start,
        endDate: end,
        deliverySlot: slot,
        deliveryDays: type === 'CUSTOM' ? chosen : [],
      })
      list.refresh()
      document.getElementById('plans')?.scrollIntoView()
    }, 'Your milk plan is active')
  }
  return (
    <>
      <PageTitle
        title="Milk subscriptions"
        subtitle="Set a routine and pay on delivery. Skip a day or pause whenever you need."
      />
      {admin ? (
        <Link className="btn" to="/admin/subscriptions">
          Manage subscriptions
        </Link>
      ) : (
        <>
          {user && (
            <section className="mb-10" id="plans">
              <h2 className="mb-5">My milk plans</h2>
              <PlanList query={list} />
            </section>
          )}
          <div className="plan-options">
            {frequencies.map(([key, Icon, desc]) => (
              <button className="panel" aria-pressed={type === key} key={key} onClick={() => setType(key)}>
                <Icon />
                <h3>{label(key)}</h3>
                <small>{desc}</small>
              </button>
            ))}
          </div>
          <Result query={milk}>
            {(items) =>
              !items.length ? (
                <Empty title="No milk is currently available" />
              ) : (
                <form className="checkout-grid" onSubmit={submit}>
                  <div className="panel stack">
                    <h2>Delivery schedule</h2>
                    <div className="form-grid">
                      <Field
                        label="Milk product"
                        error={
                          unavailable
                            ? 'Your selection is no longer available. Choose another milk product.'
                            : null
                        }
                      >
                        <select
                          required
                          value={unavailable ? '' : p.productId}
                          onChange={(e) => setId(e.target.value)}
                        >
                          {unavailable && (
                            <option disabled value="">
                              Select a product
                            </option>
                          )}
                          {items.map((item) => (
                            <option key={item.productId} value={item.productId}>
                              {item.productName} · {money(item.price)}/{item.unit}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field
                        label={'Quantity (' + p.unit + ')'}
                        type="number"
                        min={1}
                        max={Math.min(p.stockQuantity, 10000)}
                        required
                        value={qty}
                        onChange={(e) => setQty(e.target.value)}
                      />
                      <Field
                        label="Start date"
                        type="date"
                        min={today()}
                        required
                        value={start}
                        onChange={(e) => setStart(e.target.value)}
                      />
                      <Field
                        label="End date"
                        type="date"
                        min={start || today()}
                        required
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                      />
                    </div>
                    {type === 'CUSTOM' && (
                      <div className="chips">
                        {days.map((day) => (
                          <button
                            type="button"
                            key={day}
                            aria-pressed={chosen.includes(day)}
                            onClick={() =>
                              setChosen(
                                chosen.includes(day) ? chosen.filter((d) => d !== day) : [...chosen, day],
                              )
                            }
                          >
                            {label(day).slice(0, 3)}
                          </button>
                        ))}
                      </div>
                    )}
                    <Slots value={slot} onChange={setSlot} />
                    {user && (
                      <div>
                        <h3 className="mb-4">Deliver to</h3>
                        <AddressPicker selected={address} onSelect={setAddress} />
                      </div>
                    )}
                  </div>
                  <aside className="panel stack summary">
                    {unavailable ? (
                      <p>Select a milk product to see your estimate.</p>
                    ) : (
                      <>
                        <div className="mini-line">
                          <Photo product={p} />
                          <h3>{p.productName}</h3>
                        </div>
                        <p>
                          {label(type)} · {count} {count === 1 ? 'delivery' : 'deliveries'}
                        </p>
                        <p>{money(p.price * qty)} per delivery</p>
                        <h2>{money(count * p.price * qty)}</h2>
                        <small>
                          Estimated from current prices. Each delivery is billed at the price on the order
                          date.
                        </small>
                        <ErrorText>{error}</ErrorText>
                        {user ? (
                          <Submit busy={busy}>Start subscription</Submit>
                        ) : (
                          <Link
                            className="btn"
                            state={{
                              from: '/subscriptions',
                              plan: { id: String(p.productId), type, qty, chosen, start, end, slot },
                            }}
                            to="/login"
                          >
                            Sign in to subscribe
                          </Link>
                        )}
                      </>
                    )}
                  </aside>
                </form>
              )
            }
          </Result>
        </>
      )}
    </>
  )
}
