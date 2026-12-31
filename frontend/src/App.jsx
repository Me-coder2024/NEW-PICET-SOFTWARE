import { useEffect, useRef, useState } from 'react';
import { STEPS, MAX_CO_AUTHORS, emptyAuthor, initialFiles, initialForm } from './constants';
import {
  validateStep,
  validateUploadedFile,
  validatePaperFileNames,
  isSubmittingAuthorValid,
  stepOfKey,
  withoutStep,
  PAPER_ID_RE,
} from './validation';
import { checkAvailability, submitRegistration } from './api';
import BackgroundRibbon from './components/BackgroundRibbon';
import Welcome from './components/Welcome';
import Logos from './components/Logos';
import Sidebar from './components/Sidebar';
import SuccessView from './components/SuccessView';
import AdminPanel from './components/AdminPanel';
import Step1Paper from './components/steps/Step1Paper';
import Step2Authors from './components/steps/Step2Authors';
import Step3RegistrationType from './components/steps/Step3RegistrationType';
import Step4CameraReady from './components/steps/Step4CameraReady';
import Step5Payment from './components/steps/Step5Payment';

const APP_MODE = (import.meta.env.VITE_APP_MODE || '').trim().toLowerCase(); // 'form' | 'admin' | '' (both in local dev)
const PORTAL_VIEWS = new Set(['home', 'login', 'admin', 'staff', 'evaluator']);

function resolvePortalFromPath(pathname) {
  const p = pathname.toLowerCase();
  if (p === '/home' || p.startsWith('/home/')) return 'home';
  if (p === '/login' || p.startsWith('/login/')) return 'login';
  if (p === '/admin' || p.startsWith('/admin/')) return 'admin';
  if (p === '/staff' || p.startsWith('/staff/')) return 'staff';
  if (p === '/evaluator' || p.startsWith('/evaluator/')) return 'evaluator';
  return null;
}

function resolveInitialView() {
  if (APP_MODE === 'form') return 'welcome';
  return resolvePortalFromPath(window.location.pathname) || 'welcome';
}

const VIEW_TITLES = {
  home: 'PiCET 2027 | Conference Home',
  login: 'PiCET 2027 | Portal Sign In',
  admin: 'PiCET 2027 | Admin Portal',
  staff: 'PiCET 2027 | Staff Portal',
  evaluator: 'PiCET 2027 | Evaluator Portal',
};

export default function App() {
  const [view, setView] = useState(resolveInitialView); // 'welcome' | 'form' | 'success' | 'admin'
  const [step, setStep] = useState(0);
  const [maxVisited, setMaxVisited] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [files, setFiles] = useState(initialFiles);
  const [errors, setErrors] = useState({});
  const [bannerError, setBannerError] = useState('');
  const [checking, setChecking] = useState({ paperId: false, transactionId: false });
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [receipt, setReceipt] = useState(null);

  // Synchronous ref guard prevents rapid double-clicks / Enter presses
  const submittingRef = useRef(false);
  const formTopRef = useRef(null);
  const stepScrollRef = useRef(null);

  // Sync browser back/forward navigation between /, /home, /admin, /staff, and /evaluator
  useEffect(() => {
    if (APP_MODE === 'form') return undefined;
    const onPopState = () => {
      setView(resolvePortalFromPath(window.location.pathname) || 'welcome');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep the browser tab title accurate for each portal
  useEffect(() => {
    document.title = VIEW_TITLES[view] || 'PiCET 2027 | Conference Registration';
  }, [view]);

  const navigatePortal = (target) => {
    if (APP_MODE === 'form') return;
    const path = target === 'welcome' ? '/' : `/${target}`;
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollFormTop = () => {
    if (stepScrollRef.current) {
      stepScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (formTopRef.current && window.innerWidth <= 920) {
      formTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const clearError = (...keys) => {
    setErrors((prev) => {
      let changed = false;
      const next = { ...prev };
      keys.forEach((k) => {
        if (k in next) {
          delete next[k];
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      // If Paper ID changes, immediately re-check Step 4 file names
      if (field === 'paperId') {
        const nameErrs = validatePaperFileNames(updated, files);
        setErrors((prevErrs) => {
          const next = { ...prevErrs };
          delete next.paperId;
          ['paperDocx', 'paperPdf', 'copyrightForm'].forEach((k) => {
            if (nameErrs[k]) next[k] = nameErrs[k];
            else if (files[k]) delete next[k];
          });
          return next;
        });
      }
      return updated;
    });

    if (field !== 'paperId') {
      if (field === 'idMode') clearError('idProof', 'idDriveLink');
      else clearError(field);
    }
    setBannerError('');
  };

  const handleFileChange = (field, file) => {
    setFiles((prev) => {
      const nextFiles = { ...prev, [field]: file };
      if (['paperDocx', 'paperPdf', 'copyrightForm'].includes(field)) {
        const nameErrs = validatePaperFileNames(form, nextFiles);
        setErrors((prevErrs) => {
          const next = { ...prevErrs };
          if (nameErrs[field]) next[field] = nameErrs[field];
          else delete next[field];
          return next;
        });
      } else {
        const err = file ? validateUploadedFile(field, file) : null;
        setErrors((prevErrs) => {
          const next = { ...prevErrs };
          if (err) next[field] = err;
          else delete next[field];
          return next;
        });
      }
      return nextFiles;
    });
    setBannerError('');
  };

  const handleBlurPaperId = async () => {
    const trimmed = form.paperId.trim();
    if (trimmed !== form.paperId) handleFieldChange('paperId', trimmed);
    if (!trimmed || trimmed.length > 50 || !PAPER_ID_RE.test(trimmed)) return;
    setChecking((c) => ({ ...c, paperId: true }));
    const res = await checkAvailability({ paperId: trimmed });
    setChecking((c) => ({ ...c, paperId: false }));
    if (res.paperIdAvailable === false) {
      setErrors((prev) => ({ ...prev, paperId: 'This Paper ID is already registered.' }));
    }
  };

  const handleBlurTransactionId = async () => {
    const trimmed = form.transactionId.trim();
    if (trimmed !== form.transactionId) handleFieldChange('transactionId', trimmed);
    if (!trimmed || trimmed.length > 100) return;
    setChecking((c) => ({ ...c, transactionId: true }));
    const res = await checkAvailability({ transactionId: trimmed });
    setChecking((c) => ({ ...c, transactionId: false }));
    if (res.transactionIdAvailable === false) {
      setErrors((prev) => ({ ...prev, transactionId: 'This Transaction ID has already been used.' }));
    }
  };

  // Author handlers
  const handleSubmittingChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      submittingAuthor: { ...prev.submittingAuthor, [field]: value },
    }));
    clearError(`submittingAuthor.${field}`);
  };

  const handleSubmittingBlur = (field) => {
    setForm((prev) => {
      let val = prev.submittingAuthor[field].trim();
      if (field === 'orcid') val = val.toUpperCase();
      return {
        ...prev,
        submittingAuthor: { ...prev.submittingAuthor, [field]: val },
      };
    });
  };

  const handleCoAuthorChange = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      coAuthors: prev.coAuthors.map((c, i) => (i === idx ? { ...c, [field]: value } : c)),
    }));
    clearError(`coAuthors.${idx}.${field}`);
  };

  const handleCoAuthorBlur = (idx, field) => {
    setForm((prev) => ({
      ...prev,
      coAuthors: prev.coAuthors.map((c, i) => {
        if (i !== idx) return c;
        let val = c[field].trim();
        if (field === 'orcid') val = val.toUpperCase();
        return { ...c, [field]: val };
      }),
    }));
  };

  const handleAddCoAuthor = () => {
    setForm((prev) => {
      if (!isSubmittingAuthorValid(prev.submittingAuthor)) return prev;
      if (prev.coAuthors.length >= MAX_CO_AUTHORS) return prev;
      return { ...prev, coAuthors: [...prev.coAuthors, emptyAuthor()] };
    });
    clearError('coAuthors');
  };

  const handleRemoveCoAuthor = (idx) => {
    setForm((prev) => ({
      ...prev,
      coAuthors: prev.coAuthors.filter((_, i) => i !== idx),
    }));
    // Clear co-author errors since indices shifted
    setErrors((prev) => {
      const next = {};
      Object.entries(prev).forEach(([k, v]) => {
        if (!k.startsWith('coAuthors.')) next[k] = v;
      });
      return next;
    });
  };

  // Step navigation
  const handleContinue = async () => {
    setBannerError('');
    const stepErrors = validateStep(step, form, files);

    if (step === 0 && !stepErrors.paperId) {
      const paperId = form.paperId.trim();
      setChecking((c) => ({ ...c, paperId: true }));
      const res = await checkAvailability({ paperId });
      setChecking((c) => ({ ...c, paperId: false }));
      if (res.paperIdAvailable === false) {
        stepErrors.paperId = 'This Paper ID is already registered.';
      }
    }

    if (Object.keys(stepErrors).length > 0) {
      setErrors((prev) => ({ ...withoutStep(prev, step), ...stepErrors }));
      scrollFormTop();
      return;
    }

    setErrors((prev) => withoutStep(prev, step));
    const nextStep = Math.min(step + 1, STEPS.length - 1);
    setStep(nextStep);
    setMaxVisited((m) => Math.max(m, nextStep));
    scrollFormTop();
  };

  const handlePrevious = () => {
    setBannerError('');
    setConfirmReset(false);
    if (step === 0) {
      setView('welcome');
      return;
    }
    setStep((s) => Math.max(0, s - 1));
    scrollFormTop();
  };

  const handleJump = (targetStep) => {
    if (targetStep === step || targetStep > maxVisited) return;
    // Allow going backward freely; validate current step if jumping forward
    if (targetStep > step) {
      const stepErrors = validateStep(step, form, files);
      if (Object.keys(stepErrors).length > 0) {
        setErrors((prev) => ({ ...withoutStep(prev, step), ...stepErrors }));
        scrollFormTop();
        return;
      }
      setErrors((prev) => withoutStep(prev, step));
    }
    setBannerError('');
    setConfirmReset(false);
    setStep(targetStep);
    scrollFormTop();
  };

  const performReset = () => {
    setForm(initialForm());
    setFiles(initialFiles());
    setErrors({});
    setBannerError('');
    setConfirmReset(false);
    setUploadProgress(0);
    setStep(0);
    setMaxVisited(0);
    scrollFormTop();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      await handleContinue();
      return;
    }

    if (submittingRef.current) return;

    // Validate ALL 5 steps before sending (catches Paper ID -> Step 4 filename mismatches too)
    const allErrors = {};
    for (let s = 0; s < STEPS.length; s += 1) {
      Object.assign(allErrors, validateStep(s, form, files));
    }

    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      const firstBadStep = Math.min(...Object.keys(allErrors).map(stepOfKey));
      if (firstBadStep !== step) {
        setStep(firstBadStep);
        setBannerError(
          `Please fix the highlighted issue(s) in Step ${firstBadStep + 1}: ${STEPS[firstBadStep].title}.`
        );
      } else {
        setBannerError('Please fix the highlighted errors before submitting.');
      }
      scrollFormTop();
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setUploadProgress(0);
    setBannerError('');
    setConfirmReset(false);

    try {
      const fd = new FormData();
      fd.append('paperId', form.paperId.trim());
      fd.append('paperTitle', form.paperTitle.trim());
      fd.append('track', form.track);
      fd.append('abstract', form.abstract.trim());
      fd.append(
        'submittingAuthor',
        JSON.stringify({
          firstName: form.submittingAuthor.firstName.trim(),
          lastName: form.submittingAuthor.lastName.trim(),
          email: form.submittingAuthor.email.trim(),
          orcid: form.submittingAuthor.orcid.trim().toUpperCase(),
        })
      );
      fd.append(
        'coAuthors',
        JSON.stringify(
          form.coAuthors.map((c) => ({
            firstName: c.firstName.trim(),
            lastName: c.lastName.trim(),
            email: c.email.trim(),
            orcid: c.orcid.trim().toUpperCase(),
          }))
        )
      );
      fd.append('category', form.category);
      if (form.idMode === 'link') {
        fd.append('idDriveLink', form.idDriveLink.trim());
      } else if (files.idProof) {
        fd.append('idProof', files.idProof, files.idProof.name);
      }

      fd.append('paperDocx', files.paperDocx, files.paperDocx.name);
      fd.append('paperPdf', files.paperPdf, files.paperPdf.name);
      fd.append('copyrightForm', files.copyrightForm, files.copyrightForm.name);
      fd.append('transactionId', form.transactionId.trim());
      fd.append('paymentProof', files.paymentProof, files.paymentProof.name);
      fd.append('confirmed', String(form.confirmed));

      const { status, body } = await submitRegistration(fd, setUploadProgress);

      if (status === 201) {
        setReceipt({
          registrationId: body.registrationId,
          paperId: body.paperId || form.paperId.trim(),
          paperTitle: form.paperTitle.trim(),
          track: form.track,
          abstract: form.abstract.trim(),
          submittingAuthor: {
            name: `${form.submittingAuthor.firstName.trim()} ${form.submittingAuthor.lastName.trim()}`,
            email: form.submittingAuthor.email.trim(),
            orcid: form.submittingAuthor.orcid.trim().toUpperCase(),
          },
          coAuthors: form.coAuthors.map((c) => ({
            name: `${c.firstName.trim()} ${c.lastName.trim()}`,
            email: c.email.trim(),
            orcid: c.orcid.trim().toUpperCase(),
          })),
          category: form.category,
          idMethod:
            form.idMode === 'link'
              ? { type: 'Google Drive link', value: form.idDriveLink.trim() }
              : { type: 'File upload', value: files.idProof ? files.idProof.name : '' },
          docxName: files.paperDocx.name,
          pdfName: files.paperPdf.name,
          copyrightName: files.copyrightForm.name,
          transactionId: form.transactionId.trim(),
          paymentProofName: files.paymentProof.name,
        });
        setView('success');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if ((status === 400 || status === 409) && body && body.errors) {
        setErrors(body.errors);
        const badSteps = Object.keys(body.errors).map(stepOfKey);
        const firstBad = badSteps.length ? Math.min(...badSteps) : step;
        setStep(firstBad);
        setBannerError(body.message || 'Please review the highlighted fields.');
        scrollFormTop();
        return;
      }

      setBannerError(
        (body && body.message) || 'Something went wrong while submitting. Please try again.'
      );
      scrollFormTop();
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleRegisterAnother = () => {
    setForm(initialForm());
    setFiles(initialFiles());
    setErrors({});
    setBannerError('');
    setReceipt(null);
    setStep(0);
    setMaxVisited(0);
    setView('welcome');
  };

  const hasCameraReadyFiles = Boolean(files.paperDocx || files.paperPdf || files.copyrightForm);
  const step4HasError = Boolean(errors.paperDocx || errors.paperPdf || errors.copyrightForm);
  const isPortalView = APP_MODE !== 'form' && PORTAL_VIEWS.has(view);

  return (
    <main className={`page${isPortalView ? ' page-admin' : ''}`}>
      {!isPortalView && <BackgroundRibbon />}

      {view === 'welcome' && <Welcome onStart={() => setView('form')} />}

      {isPortalView && <AdminPanel portal={view} onNavigate={navigatePortal} />}

      {view === 'success' && receipt && (
        <SuccessView receipt={receipt} onRegisterAnother={handleRegisterAnother} />
      )}

      {view === 'form' && (
        <div className="card form-shell" ref={formTopRef}>
          <section className="form-main">
            <header className="form-header">
              <div className="form-header-top">
                <Logos variant="compact" />
                <span className="step-pill">
                  Step {step + 1} of {STEPS.length}
                </span>
              </div>
              <div className="mobile-progress" aria-hidden="true">
                <div
                  className="mobile-progress-bar"
                  style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                />
              </div>
              <div className="form-heading">
                <p className="form-kicker">PiCET 2027 Conference Registration</p>
                <h1>{STEPS[step].title}</h1>
                <p className="form-subtitle">{STEPS[step].subtitle}</p>
              </div>
            </header>

            {bannerError && (
              <div className="alert-banner" role="alert">
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M10 1.7a8.3 8.3 0 1 0 0 16.6 8.3 8.3 0 0 0 0-16.6Zm.9 12.4H9.1v-1.8h1.8v1.8Zm0-3.4H9.1V5.6h1.8v5.1Z"
                  />
                </svg>
                <span>{bannerError}</span>
              </div>
            )}

            <form className="form-body" onSubmit={handleSubmit} noValidate>
              <div
                ref={stepScrollRef}
                className={`form-step-content ${step === 1 ? 'is-authors-step' : ''} ${step === 4 ? 'is-payment-step' : ''}`}
              >
                {step === 0 && (
                  <Step1Paper
                    form={form}
                    errors={errors}
                    onChange={handleFieldChange}
                    onBlurPaperId={handleBlurPaperId}
                    paperIdChecking={checking.paperId}
                    hasCameraReadyFiles={hasCameraReadyFiles}
                  />
                )}

                {step === 1 && (
                  <Step2Authors
                    form={form}
                    errors={errors}
                    onSubmittingChange={handleSubmittingChange}
                    onSubmittingBlur={handleSubmittingBlur}
                    onCoAuthorChange={handleCoAuthorChange}
                    onCoAuthorBlur={handleCoAuthorBlur}
                    onAddCoAuthor={handleAddCoAuthor}
                    onRemoveCoAuthor={handleRemoveCoAuthor}
                  />
                )}

                {step === 2 && (
                  <Step3RegistrationType
                    form={form}
                    files={files}
                    errors={errors}
                    onChange={handleFieldChange}
                    onFileChange={handleFileChange}
                  />
                )}

                {step === 3 && (
                  <Step4CameraReady
                    form={form}
                    files={files}
                    errors={errors}
                    onFileChange={handleFileChange}
                  />
                )}

                {step === 4 && (
                  <Step5Payment
                    form={form}
                    files={files}
                    errors={errors}
                    onChange={handleFieldChange}
                    onBlurTxn={handleBlurTransactionId}
                    txnChecking={checking.transactionId}
                    onFileChange={handleFileChange}
                  />
                )}
              </div>

              {submitting && (
                <div className="upload-progress" role="status" aria-live="polite">
                  <div className="upload-progress-text">
                    <span>Uploading files &amp; saving registration...</span>
                    <strong>{uploadProgress}%</strong>
                  </div>
                  <div className="upload-progress-track">
                    <div className="upload-progress-fill" style={{ width: `${uploadProgress}%` }} />
                  </div>
                </div>
              )}

              {confirmReset && (
                <div className="reset-confirm" role="alert">
                  <span>Clear all entered details and selected files?</span>
                  <div className="reset-confirm-actions">
                    <button type="button" className="btn btn-danger btn-sm" onClick={performReset}>
                      Yes, Reset
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <footer className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handlePrevious}
                  disabled={submitting}
                >
                  ← Previous
                </button>

                <div className="form-actions-right">
                  {step === STEPS.length - 1 ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setConfirmReset(true)}
                        disabled={submitting}
                      >
                        Reset form
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submitting}
                      >
                        {submitting ? 'Submitting...' : 'Submit Registration'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submitting || checking.paperId}
                    >
                      Continue →
                    </button>
                  )}
                </div>
              </footer>
            </form>
          </section>

          <Sidebar
            step={step}
            maxVisited={maxVisited}
            onJump={handleJump}
            step4HasError={step4HasError}
          />
        </div>
      )}
    </main>
  );
}
