import { LIMITS } from '../../constants';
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
  return (
    <div className="step-fields">
      <div className="author-card primary-author">
        <div className="author-card-head">
          <div>
            <h3>Submitting Author</h3>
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
      </div>

      <div className="coauthors-section">
        <div className="coauthors-head">
          <div>
            <h3>Co-Authors</h3>
            <p>Optional. Add all co-authors listed on the paper. Every author must have a unique email.</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onAddCoAuthor}>
            + Add Co-Author
          </button>
        </div>

        <FieldError id="coAuthors-error" message={errors.coAuthors} />

        {form.coAuthors.length === 0 ? (
          <div className="empty-coauthors">
            No co-authors added yet. Click <strong>+ Add Co-Author</strong> if this paper has additional authors.
          </div>
        ) : (
          <div className="coauthors-list">
            {form.coAuthors.map((coAuthor, idx) => (
              <div key={coAuthor.key} className="author-card">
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
