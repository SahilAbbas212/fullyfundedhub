import { useState } from 'react';
import { estimateStudyCost } from '@/lib/study-cost';

const fields = [
  ['tuition', 'Annual tuition before scholarship', '10000'],
  ['waiver', 'Tuition waiver (%)', '100'],
  ['monthly', 'Monthly living expenses (housing, meals, transport)', '500'],
  ['livingMonths', 'Months of living expenses', '12'],
  ['stipend', 'Monthly cash stipend', '300'],
  ['stipendMonths', 'Months of stipend paid', '10'],
  ['oneTime', 'Other first-year costs (visa, travel, insurance, fees)', '600'],
  ['otherGrant', 'Other confirmed cash grant', '0'],
];
const initial = Object.fromEntries(fields.map(([key]) => [key,
  key === 'livingMonths' ? '12' : ['waiver', 'stipend', 'stipendMonths', 'otherGrant'].includes(key) ? '0' : '']));
const currencies = ['USD', 'PKR', 'EUR', 'GBP', 'CAD', 'AUD', 'HKD', 'KRW', 'JPY', 'IDR', 'TRY', 'MYR', 'SGD'];

export default function StudyCostCalculator() {
  const [values, setValues] = useState(initial);
  const [currency, setCurrency] = useState('USD');
  const result = estimateStudyCost(values);
  const format = (amount) => new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
  return (
    <section className="glass-card rounded-2xl p-5 sm:p-7 mb-8" aria-labelledby="cost-calculator">
      <h2 id="cost-calculator" className="font-heading text-2xl font-bold">Estimate your first-year cost</h2>
      <p className="text-sm text-muted-foreground mt-2">Use the same currency throughout. Enter zero where no cost or funding applies; use confirmed, unrestricted cash support only. This calculator does not fetch exchange rates or store your answers.</p>
      <label className="grid gap-2 mt-5 text-sm font-medium">Currency
        <select className="input-base" value={currency} onChange={e => setCurrency(e.target.value)}>
          {currencies.map(c => <option key={c}>{c}</option>)}
        </select>
      </label>
      <div className="grid sm:grid-cols-2 gap-4 mt-5">
        {fields.map(([key,label,example]) => (
          <label key={key} className="grid gap-2 text-sm font-medium">
            {label}
            <input className="input-base w-full min-w-0" type="number" min="0"
              max={key === 'waiver' ? 100 : key.endsWith('Months') ? 12 : 1e9}
              step={key.endsWith('Months') ? 1 : 'any'}
              placeholder={example} value={values[key]}
              onChange={e => setValues(old => ({ ...old, [key]: e.target.value }))} />
          </label>
        ))}
      </div>
      <div className="flex flex-wrap gap-4 mt-5">
        <button type="button" className="text-primary underline text-sm font-semibold" onClick={() => setValues(Object.fromEntries(fields.map(([key,,example]) => [key,example])))}>Try an example</button>
        <button type="button" className="text-primary underline text-sm font-semibold" onClick={() => setValues(initial)}>Reset</button>
      </div>
      <div className="rounded-xl border p-5 mt-6" aria-live="polite">
        {result ? <>
          <p className="text-sm text-muted-foreground">Estimated amount you still need</p>
          <p className="font-heading text-3xl sm:text-4xl font-bold break-words mt-2">{format(result.remaining)}</p>
          <dl className="grid gap-3 mt-5 text-sm">
            {[
              ['Total costs before support', result.gross],
              ['Tuition still payable', result.tuitionDue],
              ['Living expenses', result.living],
              ['Tuition scholarship', result.tuitionSupport],
              ['Cash funding', result.cashSupport],
              ['Estimated excess cash support', result.surplus],
            ].map(([label, amount]) => <div className="flex flex-wrap justify-between gap-x-4 gap-y-1" key={String(label)}><dt>{label}</dt><dd className="font-semibold">{format(Number(amount))}</dd></div>)}
          </dl>
        </> : <p className="text-sm text-muted-foreground">Enter valid amounts in all fields to calculate your estimate. Months must be whole numbers from 0 to 12; waiver must be 0–100%.</p>}
      </div>
      <p className="text-xs text-muted-foreground mt-4">Estimate only. Restricted grants may not cover tuition, and a stipend may arrive after you need to pay deposits. Confirm timing and eligible costs with the provider.</p>
    </section>
  );
}
