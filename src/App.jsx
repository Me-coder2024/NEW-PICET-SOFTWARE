import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import icons from './icons.js';
import './styles.css';

const TRACKS = ['Artificial Intelligence and Machine Learning', 'Networking, Cybersecurity and Cognitive Intelligence', 'Quantum Technologies', 'Emerging Frontiers and Interdisciplinary Applications'];
const TYPES = [['Student', 'B.Tech, M.Tech, PhD'], ['Academician', 'National'], ['Industry', 'Professionals'], ['Foreign Student', 'From outside India'], ['Academician', 'International']];
const ART = ['upload_documents', 'author_details', 'categories_noheading', 'upload_noheading', 'payment_noheading'];
const PROOF = ['pdf', 'jpg', 'jpeg', 'png'];

const Field = ({ label, wide, children, ...p }) => (
  <label className={wide ? 'field wide' : 'field'}><span>{label}{p.required && ' *'}</span>{children || <input {...p} />}</label>
);

const Person = () => (
  <div className="grid person">
    <Field label="First name" placeholder="Ananya" required />
    <Field label="Last name" placeholder="Sharma" required />
    <Field label="Email" type="email" placeholder="name@institute.com" required />
    <Field label="ORCID iD" placeholder="0000-1111-2222-3333" pattern="\d{4}-\d{4}-\d{4}-\d{3}[\dX]" title="0000-1111-2222-3333" />
  </div>
);

function Upload({ label, hint, types, name, required = true }) {
  const check = (e) => {
    const f = e.target.files[0];
    const [base, ext] = f ? [f.name.replace(/\.[^.]+$/, ''), f.name.split('.').pop().toLowerCase()] : [];
    const bad = f && (f.size > 10 * 1024 * 1024 || !types.includes(ext) || (name && base !== name));
    e.target.setCustomValidity(bad ? (name ? `(${name}) ${hint}` : hint) : '');
    e.target.reportValidity();
  };
  return (
    <Field label={label} wide required={required}>
      <small>{name && `(${name}) `}{hint}</small>
      <input type="file" accept={types.map((t) => '.' + t).join()} required={required} onChange={check} />
    </Field>
  );
}

function App() {
  const [step, setStep] = useState(0);
  const [authors, setAuthors] = useState([]);
  const [paperId, setPaperId] = useState('');
  const [useLink, setUseLink] = useState(false);
  const [done, setDone] = useState(false);
  const [round, setRound] = useState(0);
  const id = paperId || 'PaperID';

    const next = (e) => {
    e.preventDefault();
    if (step < 4) setStep(step + 1); else setDone(true);
  };
  const reset = () => {
    setRound(round + 1); setStep(0); setAuthors([]); setPaperId(''); setUseLink(false); setDone(false);
  };
  // Every step stays mounted, so typed values and chosen files survive Previous.
  const page = (i, title, sub, body) => (
    <form key={i} hidden={step !== i} onSubmit={next}>
      {i > 0 && <button type="button" className="link" onClick={() => setStep(i - 1)}>Previous</button>}
      <h1>{title}</h1>{sub && <p>{sub}</p>}
      {body}
      <div className="actions">
        {i === 4 && <button type="button" className="link" onClick={reset}>Reset form</button>}
        <button className="primary" disabled={done}>{i < 4 ? 'Continue →' : done ? '✓' : 'Submit Registration'}</button>
      </div>
    </form>
  );

  return (
    <main className="card">
      <header>
        <img src="/images/parul.png" alt="Parul University" /><i /><img src="/images/picet_green.png" alt="PiCET" />
        <div className="progress"><b>Step {step + 1} of 5</b>
          <div>{ART.map((a, i) => <span key={a} className={i <= step ? 'on' : ''} />)}</div>
        </div>
      </header>
      <div className="body">
        <section key={round}>
          <div aria-hidden="true" className="icons" dangerouslySetInnerHTML={{ __html: icons }} />
          {page(0, 'Paper Details', 'Enter details of your research paper below', <>
            <Field label="Paper ID" required value={paperId} onChange={(e) => setPaperId(e.target.value.trim())} />
            <Field label="Paper Title" required />
            <Field label="Track" required><select required defaultValue=""><option value="" disabled>Select a track</option>{TRACKS.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Abstract" required><textarea rows="6" required /></Field>
          </>)}
          {page(1, 'Author Details', null, <>
            <h2>Submitting author</h2><p>The corresponding author for this registration.</p>
            <Person />
            <h2>Co-authors</h2><p>Add everyone else who contributed to the paper. Optional if you are the solo author.</p>
            {!authors.length && <p className="empty">No co-author added yet</p>}
            {authors.map((key, n) => (
              <fieldset key={key}><legend>Co-author {n + 1}</legend>
                <button type="button" className="remove" aria-label={`Remove co-author ${n + 1}`} onClick={() => setAuthors(authors.filter((k) => k !== key))}>×</button>
                <Person />
              </fieldset>
            ))}
            <button type="button" className="outline" onClick={() => setAuthors([...authors, Date.now()])}>+ Add co-author</button>
          </>)}
          {page(2, 'Registration type', 'Choose the category that applies to the submitting author.', <>
            <div className="grid">{TYPES.map(([a, b]) => (
              <label key={a + b} className="choice"><input type="radio" name="type" required /><span><b>{a}</b><br />{b}</span></label>
            ))}</div>
            <p>Proof of your current affiliation. Used only to verify the registration category.</p>
            {useLink
              ? <Field label="Student / Faculty ID" type="url" required pattern="https://drive\.google\.com/.*" title="https://drive.google.com/" placeholder="https://drive.google.com/" />
              : <Upload label="Student / Faculty ID" hint="PDF, JPG or PNG, max 10 MB." types={PROOF} />}
            <button type="button" className="link" onClick={() => setUseLink(!useLink)}>{useLink ? 'Upload from device' : 'Use a Google Drive link instead'}</button>
          </>)}
          {page(3, 'Camera-ready Paper Upload', null, <>
            <Upload label="Document file" hint="Upload 1 supported file: DOCX, max 10 MB." types={['docx']} name={`fullpaper_${id}`} />
            <Upload label="PDF file" hint="Upload 1 supported file: PDF, max 10 MB." types={['pdf']} name={`fullpaper_${id}`} />
            <Upload label="Copyright form" hint="Upload 1 supported file: PDF, max 10 MB." types={['pdf']} name={`Copyrightform_${id}`} />
          </>)}
          {page(4, 'Payment details', 'Registration fee payment reference.', <>
            <Field label="Transaction ID" required />
            <small>UTR / reference number from your bank or payment gateway.</small>
            <Upload label="Payment proof" hint="Screenshot or receipt (PDF, JPG, PNG), max 10 MB." types={PROOF} />
            <label className="choice"><input type="checkbox" required /><span>I confirm that all the details above are correct, that the attached copyright form is signed by the submitting author on behalf of all co-authors, and that I accept the conference publication terms.</span></label>
          </>)}
        </section>
        <aside><img src={`/images/${ART[step]}.png`} alt="" /></aside>
      </div>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
