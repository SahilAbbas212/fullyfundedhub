import { useRef, useState } from 'react';
import { proportionalGpa, weightedGpa } from '@/lib/gpa';

const scales = ['4', '4.3', '5', '7', '10', '20', '100'];
const empty = () => [{id: 1, credits: '', points: ''}, {id: 2, credits: '', points: ''}, {id: 3, credits: '', points: ''}];
const example = [{id: 1, credits: '3', points: '4'}, {id: 2, credits: '3', points: '3.5'}, {id: 3, credits: '2', points: '3'}];
const format = n => new Intl.NumberFormat('en', {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(n);

/** @param {{label: string, value: string, onChange: (value: string) => void}} props */
function ScaleSelect({label, value, onChange}) {
  return <label className="grid gap-2 text-sm font-medium">{label}
    <select className="input-base w-full" value={value} onChange={e => onChange(e.target.value)}>
      {scales.map(scale => <option key={scale} value={scale}>{scale}-point scale</option>)}
    </select>
  </label>;
}

export default function GpaCalculator() {
  const [scale, setScale] = useState('4');
  const [rows, setRows] = useState(empty);
  const nextId = useRef(4);
  const [value, setValue] = useState('');
  const [from, setFrom] = useState('4');
  const [to, setTo] = useState('10');
  const result = weightedGpa(rows, scale);
  const equivalent = proportionalGpa(value, from, to);
  const update = (id, key, value) => setRows(old => old.map(row => row.id === id ? {...row, [key]: value} : row));
  return (
    <div className="grid gap-6 mb-8">
      <section className="glass-card rounded-2xl p-5 sm:p-7" aria-labelledby="gpa-calculator">
        <h2 id="gpa-calculator" className="font-heading text-2xl font-bold">Calculate weighted GPA or CGPA</h2>
        <p className="text-sm text-muted-foreground mt-2">Enter grade points and GPA-eligible credits from your own institution. For cumulative GPA, you can enter each completed semester as a row using its GPA and GPA credits (rounded semester GPAs can introduce small differences).</p>
        <div className="mt-5"><ScaleSelect label="Your grading scale" value={scale} onChange={setScale}/></div>
        <div className="grid gap-3 mt-5">
          {rows.map((row, i) => <fieldset key={row.id} className="rounded-xl border p-3 min-w-0">
            <legend className="px-2 text-sm font-semibold">Course or semester {i + 1}</legend>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="grid gap-1 text-sm font-medium">Credits
                <input className="input-base w-full min-w-0" type="number" min="0.01" max="10000" step="any" value={row.credits}
                  onChange={e => update(row.id, 'credits', e.target.value)} placeholder="3"/>
              </label>
              <label className="grid gap-1 text-sm font-medium">Grade points
                <input className="input-base w-full min-w-0" type="number" min="0" max={scale} step="any" value={row.points}
                  onChange={e => update(row.id, 'points', e.target.value)} placeholder="3.5"/>
              </label>
            </div>
            {rows.length > 1 && <button type="button" className="text-primary underline text-sm mt-2" aria-label={'Remove course or semester ' + (i + 1)}
              onClick={() => setRows(old => old.filter(r => r.id !== row.id))}>Remove</button>}
          </fieldset>)}
        </div>
        <div className="flex flex-wrap gap-4 mt-4">
          <button type="button" className="text-primary underline text-sm font-semibold disabled:opacity-50" disabled={rows.length >= 50}
            onClick={() => { const id = nextId.current++; setRows(old => [...old, {id, credits: '', points: ''}]); }}>Add course or semester</button>
          <button type="button" className="text-primary underline text-sm font-semibold" onClick={() => {setScale('4'); setRows(example); nextId.current = 4;}}>Try GPA example</button>
          <button type="button" className="text-primary underline text-sm font-semibold" onClick={() => {setRows(empty()); setScale('4'); nextId.current = 4;}}>Reset GPA</button>
        </div>
        <div className="rounded-xl border p-5 mt-6" aria-live="polite">
          {result ? <><p className="text-sm text-muted-foreground">Estimated weighted GPA</p>
            <p className="font-heading text-3xl sm:text-4xl font-bold mt-2">{format(result.gpa)} / {scale}</p>
            <p className="text-sm mt-2">GPA credits: {format(result.credits)} · Quality points: {format(result.quality)}</p></>
            : <p className="text-sm text-muted-foreground">Enter positive credits and grade points within the selected scale in every row.</p>}
        </div>
        <p className="text-xs text-muted-foreground mt-4">Exclude credits not counted toward GPA under your institution’s rules. Use the official transcript for admissions, including its rounding and repeated-course rules.</p>
      </section>
      <section className="glass-card rounded-2xl p-5 sm:p-7" aria-labelledby="scale-converter">
        <h2 id="scale-converter" className="font-heading text-2xl font-bold">Compare grading scales (proportional only)</h2>
        <p className="text-sm text-muted-foreground mt-2">This is a simple mathematical ratio, not an international grade conversion or an official percentage equivalent. Grading systems are not interchangeable.</p>
        <div className="grid sm:grid-cols-2 gap-4 mt-5">
          <ScaleSelect label="Original scale" value={from} onChange={setFrom}/>
          <ScaleSelect label="Comparison scale" value={to} onChange={setTo}/>
          <label className="grid gap-2 text-sm font-medium sm:col-span-2">Your original GPA
            <input className="input-base w-full" type="number" min="0" max={from} step="any" value={value} onChange={e => setValue(e.target.value)} placeholder="3.5"/>
          </label>
        </div>
        <div aria-live="polite" className="rounded-xl border p-5 mt-5">
          {equivalent !== null ? <><p className="text-sm text-muted-foreground">Mathematical comparison (not an official GPA)</p>
            <p className="font-heading text-3xl font-bold mt-2">{format(equivalent)} / {to}</p></>
            : <p className="text-sm text-muted-foreground">Enter a GPA between zero and your original scale maximum.</p>}
        </div>
        <p className="text-xs text-muted-foreground mt-4">Your scholarship provider may require a country-specific credential evaluation. Do not submit this ratio as an official grade unless the provider explicitly accepts that method.</p>
      </section>
      <p className="text-xs text-muted-foreground">Calculations run on your device; your grades are not sent to or saved by this calculator.</p>
    </div>
  );
}
