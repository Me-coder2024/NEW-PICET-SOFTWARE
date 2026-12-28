import { MAX_FILE_MB } from '../../constants';
import { expectedFileNames } from '../../validation';
import { FileField } from '../Fields';

export default function Step4CameraReady({ form, files, errors, onFileChange }) {
  const paperId = (form && form.paperId ? form.paperId.trim() : '') || 'PaperID';
  const expected = expectedFileNames(paperId);

  return (
    <div className="step-fields">
      <FileField
        label="Camera-Ready Document (DOCX)"
        name="paperDocx"
        file={files.paperDocx}
        onChange={(f) => onFileChange('paperDocx', f)}
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        error={errors.paperDocx}
        expectedName={expected.paperDocx}
        instruction={
          <>
            Upload your final camera-ready research paper in Microsoft Word format (.docx), named{' '}
            <code>{expected.paperDocx}</code>. Maximum file size: {MAX_FILE_MB} MB.
          </>
        }
      />

      <FileField
        label="Camera-Ready Paper (PDF)"
        name="paperPdf"
        file={files.paperPdf}
        onChange={(f) => onFileChange('paperPdf', f)}
        accept=".pdf,application/pdf"
        error={errors.paperPdf}
        expectedName={expected.paperPdf}
        instruction={
          <>
            Upload the final version of your research paper in PDF format (.pdf), named{' '}
            <code>{expected.paperPdf}</code>. Maximum file size: {MAX_FILE_MB} MB.
          </>
        }
      />

      <FileField
        label="Signed Copyright Form"
        name="copyrightForm"
        file={files.copyrightForm}
        onChange={(f) => onFileChange('copyrightForm', f)}
        accept=".pdf,application/pdf"
        error={errors.copyrightForm}
        expectedName={expected.copyrightForm}
        instruction={
          <>
            Upload the duly signed copyright form in PDF format (.pdf), named{' '}
            <code>{expected.copyrightForm}</code>. Maximum file size: {MAX_FILE_MB} MB.
          </>
        }
      />
    </div>
  );
}
