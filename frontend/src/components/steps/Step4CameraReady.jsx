import { MAX_FILE_MB } from '../../constants';
import { FileField } from '../Fields';

const instr = (text) => `${text} Maximum file size: ${MAX_FILE_MB} MB.`;

export default function Step4CameraReady({ files, errors, onFileChange }) {
  return (
    <div className="step-fields">
      <FileField
        label="Camera-Ready Document (DOCX)"
        name="paperDocx"
        file={files.paperDocx}
        onChange={(f) => onFileChange('paperDocx', f)}
        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        error={errors.paperDocx}
        instruction={instr(
          'Upload your final camera-ready research paper in Microsoft Word format (.docx).'
        )}
      />

      <FileField
        label="Camera-Ready Paper (PDF)"
        name="paperPdf"
        file={files.paperPdf}
        onChange={(f) => onFileChange('paperPdf', f)}
        accept=".pdf,application/pdf"
        error={errors.paperPdf}
        instruction={instr('Upload the final version of your research paper in PDF format (.pdf).')}
      />

      <FileField
        label="Signed Copyright Form"
        name="copyrightForm"
        file={files.copyrightForm}
        onChange={(f) => onFileChange('copyrightForm', f)}
        accept=".pdf,application/pdf"
        error={errors.copyrightForm}
        instruction={instr('Upload the duly signed copyright form in PDF format (.pdf).')}
      />
    </div>
  );
}
