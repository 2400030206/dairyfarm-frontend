import { useRemote, useAction } from '../../hooks/useRemote'
import { useEffect, useState } from 'react'
import { payments, refund, reviewRazorpayMe, screenshot } from '../../services/adminService'
import { Dialog, useConfirm } from '../../components/ConfirmDialog'
import { Table } from '../../components/AdminUI'
import { PageTitle, Result, Status, Field, Submit, ErrorText } from '../../components/UI'
import { dateLabel, label, money, exactMoney } from '../../utils/format'

function SavedReceipt({ id }) {
  const [open, setOpen] = useState(false)
  return (
    <details onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Screenshot</summary>
      {open && <Receipt id={id} />}
    </details>
  )
}

function Receipt({ id }) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true,
      src
    screenshot(id)
      .then((blob) => {
        if (!active) return
        src = URL.createObjectURL(blob)
        setUrl(src)
      })
      .catch((e) => {
        if (active) setError(e.message)
      })
    return () => {
      active = false
      if (src) URL.revokeObjectURL(src)
    }
  }, [id])
  if (error) return <ErrorText>{error}</ErrorText>
  return url ? (
    <a className="text-link" href={url} target="_blank" rel="noopener noreferrer">
      <img className="receipt-preview" src={url} alt="Payment screenshot" />
      Open full image
    </a>
  ) : (
    <p role="status">Loading screenshot…</p>
  )
}

function Review({ payment: p, close, refresh }) {
  const refunding = p.status === 'REFUND_PENDING'
  const [rejecting, setRejecting] = useState(false)
  const [error, setError] = useState('')
  const { busy, run } = useAction()
  const action = refunding ? 'refund' : rejecting ? 'reject' : 'verify'
  const title = refunding ? 'Record full refund' : rejecting ? 'Reject payment' : 'Verify payment'
  function submit(e) {
    e.preventDefault()
    const details = Object.fromEntries(new FormData(e.currentTarget))
    if (action === 'verify') details.captured = details.captured === 'on'
    setError('')
    run(async () => {
      try {
        await reviewRazorpayMe(p.orderId, action, details)
        close()
        refresh()
      } catch (e) {
        setError(e.message)
      }
    })
  }
  return (
    <Dialog
      title={title + ' · #' + p.orderId}
      close={() => {
        if (!busy) close()
      }}
    >
      <form key={action} className="stack" onSubmit={submit}>
        <div className="receipt-total">
          <b>{exactMoney(p.amount)} · Razorpay.me</b>
          <span className="receipt-ref">
            {p.customerName} · {p.customerEmail}
          </span>
          <span>Order note</span>
          <code>{p.orderNumber}</code>
          <span>{refunding ? 'Payment ID' : 'Customer reference'}</span>
          <code>{refunding ? p.transactionId : p.submittedReference}</code>
          {p.submittedAt && <small>Submitted {dateLabel(p.submittedAt, true)} IST</small>}
        </div>
        {p.hasScreenshot && <Receipt id={p.paymentId} />}
        {rejecting ? (
          <>
            <p>
              Reject only after checking the dashboard. This cancels the order and releases the stock. Handle
              any money received separately in Razorpay.
            </p>
            <Field label="Reason shown to customer" name="reason" required maxLength={250} />
          </>
        ) : (
          <>
            <p>
              Open the{' '}
              <a
                className="text-link"
                href="https://dashboard.razorpay.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                live Razorpay dashboard
              </a>
              .{' '}
              {refunding
                ? 'Process the refund in Razorpay first. Enter the processed refund details below.'
                : 'Find the captured transaction and enter its details below. Leave the order pending if anything is unclear.'}
            </p>
            <Field label="Amount in INR" name="amount" type="number" min="1" step="0.01" required />
            {!refunding && (
              <Field label="Order number from payment note" name="orderNumber" required autoComplete="off" />
            )}
            <Field
              label="Razorpay payment ID"
              name="transactionId"
              placeholder="pay_…"
              pattern="pay_[A-Za-z0-9]{6,80}"
              required
              autoComplete="off"
            />
            {!refunding && !p.submittedReference?.startsWith('pay_') && (
              <Field
                label="Bank reference or UTR"
                name="utr"
                pattern="[A-Za-z0-9]{6,35}"
                required
                autoComplete="off"
              />
            )}
            {refunding ? (
              <Field
                label="Processed refund ID"
                name="refundId"
                placeholder="rfnd_…"
                pattern="rfnd_[A-Za-z0-9]{6,80}"
                required
              />
            ) : (
              <label className="check">
                <input type="checkbox" name="captured" required />I verified this INR payment is captured and
                has no refund in Razorpay.
              </label>
            )}
          </>
        )}
        <ErrorText>{error}</ErrorText>
        <Submit className={rejecting ? 'danger' : ''} busy={busy}>
          {refunding ? title : rejecting ? 'Reject and cancel order' : 'Verify and confirm order'}
        </Submit>
        {!refunding && (
          <button
            type="button"
            className="text-link"
            disabled={busy}
            onClick={() => {
              setError('')
              setRejecting(!rejecting)
            }}
          >
            {rejecting ? 'Back to verification' : 'Reject a mismatched reference'}
          </button>
        )}
      </form>
    </Dialog>
  )
}

export function Transactions({ items, refresh }) {
  const confirm = useConfirm(),
    { busy, run } = useAction()
  const [selected, select] = useState(null)
  return (
    <>
      <Table
        rows={items}
        id="paymentId"
        headers={['Order & customer', 'Date', 'Method', 'Amount', 'Status', 'Transaction']}
        render={(p) => [
          <div className="transaction-id">
            <b>
              #{p.orderId} · {p.customerName}
            </b>
            <small>{p.customerEmail}</small>
          </div>,
          dateLabel(p.paidAt || p.createdAt),
          label(p.paymentMethod),
          exactMoney(p.amount),
          <Status value={p.status} />,
          <div className="transaction-id">
            {p.transactionId || '—'}
            {p.submittedReference && <small>Submitted · {p.submittedReference}</small>}
            {p.rejectionReason && <small>{p.rejectionReason}</small>}
            {p.refundId && <small>{p.refundId}</small>}
            {refresh && p.hasScreenshot && p.status !== 'UNDER_VERIFICATION' && (
              <SavedReceipt id={p.paymentId} />
            )}
            {refresh &&
              p.paymentMethod === 'RAZORPAY_LINK' &&
              ['UNDER_VERIFICATION', 'REFUND_PENDING'].includes(p.status) && (
                <button className="text-link" onClick={() => select(p)}>
                  {p.status === 'REFUND_PENDING' ? 'Record refund' : 'Review payment'}
                </button>
              )}
            {refresh && p.paymentMethod !== 'RAZORPAY_LINK' && p.status === 'REFUND_PENDING' && (
              <button
                className="text-link"
                disabled={busy}
                onClick={async () => {
                  if (
                    await confirm(
                      'Request or refresh refund?',
                      money(p.amount) + ' for order #' + p.orderId,
                      'Continue',
                    )
                  )
                    run(async () => {
                      await refund(p.orderId)
                      refresh()
                    }, 'Refund status updated')
                }}
              >
                Manage refund
              </button>
            )}
          </div>,
        ]}
      />
      {selected && <Review payment={selected} close={() => select(null)} refresh={refresh} />}
    </>
  )
}
export default function ManagePayments() {
  const list = useRemote(payments, [], true, 30000)
  const [status, setStatus] = useState('')
  return (
    <>
      <PageTitle title="Payment Management">
        <select aria-label="Filter payments" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All payments</option>
          {['PENDING', 'UNDER_VERIFICATION', 'PAID', 'FAILED', 'REJECTED', 'REFUND_PENDING', 'REFUNDED'].map(
            (s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ),
          )}
        </select>
      </PageTitle>
      <Result query={list}>
        {(items) => (
          <Transactions
            items={status ? items.filter((p) => p.status === status) : items}
            refresh={list.refresh}
          />
        )}
      </Result>
    </>
  )
}
