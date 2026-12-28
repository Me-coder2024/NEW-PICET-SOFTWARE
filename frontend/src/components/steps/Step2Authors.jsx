import { useEffect, useRef } from 'react';
import { LIMITS, MAX_CO_AUTHORS } from '../../constants';
import { isSubmittingAuthorValid } from '../../validation';
import { TextField, FieldError } from '../Fields';

function AuthorFields({ prefix, author, errors, onFieldChange, onFieldBlur }) {
  return (
    <div className="author-grid">
      <TextField
        label="First Name"
        name={`${prefix}.firstName`}
        value={author.firstName}
        onChange={(v) => onFieldChange('firstName', v)}
        onBlur={() => onFieldBlur('firstName')}
        error={errors[`${prefix}.firstName`]}
        required
        maxLength={LIMITS.name}
        placeholder="e.g. Aarav"
        autoComplete="given-name"
      />
      <TextField
        label="Last Name"
        name={`${prefix}.lastName`}
        value={author.lastName}
        onChange={(v) => onFieldChange('lastName', v)}
        onBlur={() => onFieldBlur('lastName')}
        error={errors[`${prefix}.lastName`]}
        required
        maxLength={LIMITS.name}
        placeholder="e.g. Patel"
        autoComplete="family-name"
      />
      <TextField
        label="Email Address"
        name={`${prefix}.email`}
        type="email"
        value={author.email}
        onChange={(v) => onFieldChange('email', v)}
        onBlur={() => onFieldBlur('email')}
        error={errors[`${prefix}.email`]}
        required
        placeholder="author@university.edu"
        autoComplete="email"
      />
      <TextField
        label="ORCID iD"
        name={`${prefix}.orcid`}
        value={author.orcid}
        onChange={(v) => onFieldChange('orcid', v)}
        onBlur={() => onFieldBlur('orcid')}
        error={errors[`${prefix}.orcid`]}
        placeholder="0000-0000-0000-0000"
        hint="Format: 0000-0000-0000-0000 (last character may be X)"
      />
    </div>
  );
}

export default function Step2Authors({
  form,
  errors,
  onSubmittingChange,
  onSubmittingBlur,
  onCoAuthorChange,
  onCoAuthorBlur,
  onAddCoAuthor,
  onRemoveCoAuthor,
}) {
  const lastCoAuthorRef = useRef(null);
  const prevCountRef = useRef(form.coAuthors.length);

  // Scroll only the authors box to a newly added co-author
  useEffect(() => {
    if (form.coAuthors.length > prevCountRef.current && lastCoAuthorRef.current) {
      lastCoAuthorRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    prevCountRef.current = form.coAuthors.length;
  }, [form.coAuthors.length]);

  const count = form.coAuthors.length;
  const maxReached = count >= MAX_CO_AUTHORS;
  const submittingReady = isSubmittingAuthorValid(form.submittingAuthor);

  return (
    <div className="authors-box">
      <div className="authors-box-scroll">
        <section className="author-entry author-entry-primary">
          <div className="author-card-head">
            <div>
              <h4>Submitting Author</h4>
              <p>Corresponding author who signs the copyright form and receives confirmation.</p>
            </div>
            <span className="badge badge-green">Corresponding</span>
          </div>
          <AuthorFields
            prefix="submittingAuthor"
            author={form.submittingAuthor}
            errors={errors}
            onFieldChange={onSubmittingChange}
            onFieldBlur={onSubmittingBlur}
          />
        </section>

        <FieldError id="coAuthors-error" message={errors.coAuthors} />

        {form.coAuthors.map((coAuthor, idx) => {
          const isLast = idx === count - 1;
          return (
            <section
              key={coAuthor.key}
              ref={isLast ? lastCoAuthorRef : null}
              className="author-entry"
            >
              <div className="author-card-head">
                <h4>Co-Author {idx + 1}</h4>
                <button
                  type="button"
                  className="link-btn danger"
                  onClick={() => onRemoveCoAuthor(idx)}
                >
                  Remove
                </button>
              </div>
              <AuthorFields
                prefix={`coAuthors.${idx}`}
                author={coAuthor}
                errors={errors}
                onFieldChange={(field, val) => onCoAuthorChange(idx, field, val)}
                onFieldBlur={(field) => onCoAuthorBlur(idx, field)}
              />
            </section>
          );
        })}

        {!maxReached && (
          <div className="add-coauthor-row">
            <button
              type="button"
              className="btn btn-outline add-coauthor-btn"
              onClick={onAddCoAuthor}
              disabled={!submittingReady}
              title={
                submittingReady
                  ? 'Add a co-author'
                  : 'Fill in valid Submitting Author details first'
              }
            >
              + Add Co-Author
            </button>
            {!submittingReady && (
              <p className="hint">Complete the Submitting Author details to add co-authors.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
