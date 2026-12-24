import { TRACKS, LIMITS } from '../../constants';
import { TextField, SelectField } from '../Fields';

export default function Step1Paper({
  form,
  errors,
  onChange,
  onBlurPaperId,
  paperIdChecking,
  hasCameraReadyFiles,
}) {
  return (
    <div className="step-fields">
      <TextField
        label="Paper ID"
        name="paperId"
        value={form.paperId}
        onChange={(v) => onChange('paperId', v)}
        onBlur={onBlurPaperId}
        error={errors.paperId}
        required
        maxLength={LIMITS.paperId}
        showCount
        placeholder="e.g. PICET2027_104"
        hint={
          paperIdChecking
            ? 'Checking Paper ID availability...'
            : 'Letters, numbers, hyphens (-) and underscores (_) only. One registration per Paper ID.'
        }
      />

      {hasCameraReadyFiles && (
        <div className="inline-note">
          Changing the Paper ID will re-check your uploaded file names in Step 4.
        </div>
      )}

      <TextField
        label="Paper Title"
        name="paperTitle"
        value={form.paperTitle}
        onChange={(v) => onChange('paperTitle', v)}
        onBlur={() => onChange('paperTitle', form.paperTitle.trim())}
        error={errors.paperTitle}
        required
        maxLength={LIMITS.paperTitle}
        showCount
        placeholder="Enter the full title of your accepted paper"
      />

      <SelectField
        label="Conference Track"
        name="track"
        value={form.track}
        onChange={(v) => onChange('track', v)}
        options={TRACKS}
        error={errors.track}
        required
        placeholder="Select a conference track"
      />

      <TextField
        label="Abstract"
        name="abstract"
        value={form.abstract}
        onChange={(v) => onChange('abstract', v)}
        onBlur={() => onChange('abstract', form.abstract.trim())}
        error={errors.abstract}
        required
        multiline
        rows={6}
        maxLength={LIMITS.abstract}
        showCount
        placeholder="Paste or type your paper abstract..."
      />
    </div>
  );
}
