import { MAX_FILE_MB } from '../../constants';
import { expectedFileNames } from '../../validation';
import { FileField } from '../Fields';

export default function Step4CameraReady({ form, files, errors, onFileChange }) {
  const paperId = form.paperId.trim();
  const expected = expectedFileNames(paperId);

  return (
    <div className="step-fields">
      <div className="naming-banner">
        <div className="naming-banner-head">
          <strong>Exact File Naming Required</strong>
          <span className="pill-id">Paper ID: {paperId || 'Not set'}</span>
        </div>
        <p>
          Each file must be under {MAX_FILE_MB} MB and match the exact case-sensitive name below:
        </p>
        <ul className="naming-list">
          <li><code>{expected.paperDocx}</code></li>
          <li><code>{expected.paperPdf}</code></li>
          <li><code>{expected.copyrightForm}</code></li>
        </ul>
      </div>

      <FileField
        label="Camera-Ready Document (DOCX)"
        name="paperDocx"
        file={files.paperDocx}
        onChange={(f) => onFileChange('paperDocx', f)}
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        error={errors.paperDocx}
        expectedName={expected.paperDocx}
        hint={`DOCX only, max ${MAX_FILE_MB} MB. Exact name: ${expected.paperDocx}`}
      />

      <FileField
        label="Camera-Ready Paper (PDF)"
        name="paperPdf"
        file={files.paperPdf}
        onChange={(f) => onFileChange('paperPdf', f)}
        accept=".pdf,application/pdf"
        error={errors.paperPdf}
        expectedName={expected.paperPdf}
        hint={`PDF only, max ${MAX_FILE_MB} MB. Exact name: ${expected.paperPdf}`}
      />

      <FileField
        label="Signed Copyright Form (PDF)"
        name="copyrightForm"
        file={files.copyrightForm}
        onChange={(f) => onFileChange('copyrightForm', f)}
        accept=".pdf,application/pdf"
        error={errors.copyrightForm}
        expectedName={expected.copyrightForm}
        hint={`PDF only, max ${MAX_FILE_MB} MB. Exact name: ${expected.copyrightForm}`}
      />
    </div>
  );
}
