/**
 * pages/HomePage.jsx
 *
 * Editorial Landing Page (/) explaining:
 *  - What Terra Ledger is
 *  - Why it is used (problem + cryptographic & privacy guarantees)
 *  - How it is used (step-by-step workflow + SVG architecture diagram)
 *  - Role use cases, live verification preview, and direct workspace CTAs
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';
import AppLayout from '../components/AppLayout.jsx';
import SectionLabel from '../components/SectionLabel.jsx';
import Button from '../components/Button.jsx';
import Marquee from '../components/Marquee.jsx';
import StepCard from '../components/StepCard.jsx';
import StatBlock from '../components/StatBlock.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { prefersReducedMotion, useLenis } from '../utils/motion.js';

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    idx: '01/05',
    title: 'OCR Scan Intake',
    desc: 'Upload PNG, JPEG, TIFF, or PDF deed scans. Python OpenCV + Tesseract extracts survey number, owner, area, and boundaries into editable fields.',
    stat: '10+',
    statLabel: 'EXTRACTED FIELDS',
  },
  {
    idx: '02/05',
    title: 'Officer Review & Audit',
    desc: 'Revenue officers compare extracted fields against the scan, fix low-confidence values, and approve or reject with immutable audit trails.',
    stat: '100%',
    statLabel: 'AUDITED DECISIONS',
  },
  {
    idx: '03/05',
    title: 'Encrypted IPFS Storage',
    desc: 'Approved deeds are encrypted with AES-256-GCM before Kubo IPFS upload, while SHA-256 of the original bytes is anchored for verification.',
    stat: '256-BIT',
    statLabel: 'AES-GCM CIPHER',
  },
  {
    idx: '04/05',
    title: 'Byte-Exact Verification',
    desc: 'Anyone signed in holding a deed file can hash it and compare against LandRegistry.sol. Changing a single byte triggers a mismatch.',
    stat: '1 BYTE',
    statLabel: 'TAMPER SENSITIVITY',
  },
  {
    idx: '05/05',
    title: 'Consent-Gated Transfers',
    desc: 'Owners sign EIP-191 consent requests in their wallet before a Land Registrar appends a new version on-chain — old versions stay readable.',
    stat: 'V1 → VN',
    statLabel: 'APPEND-ONLY HISTORY',
  },
];

const HOW_STEPS = [
  {
    title: 'Sign In & Link Wallet',
    badge: 'CITIZEN · EIP-191',
    description: 'Register or log in with JWT authentication, then sign a one-time challenge in your wallet to bind your Ethereum address.',
  },
  {
    title: 'Upload Deed Scan for OCR',
    badge: 'FASTAPI · TESSERACT',
    description: 'Submit a scanned deed document. The OCR service extracts structured land details and places the record in PENDING_REVIEW.',
  },
  {
    title: 'Officer Approves, Encrypts & Commits',
    badge: 'AES-256-GCM · SOLIDITY',
    description: 'A Revenue Officer verifies fields and approves. The backend encrypts the file to IPFS and commits record ID, CID, and SHA-256 on-chain.',
  },
  {
    title: 'Verify Anytime or Transfer Ownership',
    badge: 'VERIFY · REGISTRAR',
    description: 'Verify any copy against the smart contract in seconds, or initiate a transfer requiring seller wallet consent and Registrar approval.',
  },
];

const USE_CASES = [
  {
    role: 'CITIZEN / LANDOWNER',
    headline: 'Prove a deed copy has never been altered.',
    body: 'Upload scanned deeds, download your AES-256-GCM decrypted original anytime, verify file integrity, and authorize transfers with EIP-191 wallet consent.',
    ctaLabel: 'Open Citizen Workspace',
    ctaTo: '/citizen',
  },
  {
    role: 'REVENUE OFFICER',
    headline: 'Review OCR extractions before anything hits the chain.',
    body: 'Inspect pending submissions, correct survey numbers or boundaries, reject invalid scans, and trigger cryptographic IPFS + blockchain commits.',
    ctaLabel: 'Open Officer Queue',
    ctaTo: '/officer',
  },
  {
    role: 'LAND REGISTRAR',
    headline: 'Execute mutations without erasing history.',
    body: 'Verify that seller consent signatures are valid and non-expired, then append version v2+ on LandRegistry.sol while keeping v1 readable forever.',
    ctaLabel: 'Open Registrar Queue',
    ctaTo: '/officer',
  },
  {
    role: 'ANY VERIFIER',
    headline: 'Honest, cryptographic bit-for-bit verification.',
    body: 'Drop any deed file into /verify to compare its SHA-256 digest against the smart contract. Clear verdicts with transparent scope disclaimers.',
    ctaLabel: 'Verify a Document',
    ctaTo: '/verify',
  },
];

export default function HomePage() {
  useLenis(true);
  const { isAuthenticated, role } = useAuth();
  const rootRef = useRef(null);

  const [activeStep, setActiveStep] = useState(0);
  const [activeFeature, setActiveFeature] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [previewMode, setPreviewMode] = useState('match');

  const workspacePath =
    role === 'ADMIN' ? '/admin' :
    role === 'OFFICER' || role === 'REGISTRAR' ? '/officer' :
    '/citizen';

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      // 1. Hero masked line reveal
      const heroLines = document.querySelectorAll('.hero-reveal-line');
      gsap.fromTo(
        heroLines,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power4.out',
        }
      );

      // 2. Problem statement word-by-word scrubbed reveal
      const problemEl = document.querySelector('.problem-statement-text');
      if (problemEl) {
        const split = new SplitType(problemEl, { types: 'words' });
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            stagger: 0.04,
            ease: 'none',
            scrollTrigger: {
              trigger: '.problem-section',
              start: 'top 72%',
              end: 'bottom 65%',
              scrub: true,
            },
          }
        );
      }

      // 3. Pinned statement visual expansion (desktop only)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.fromTo(
          '.pinned-insert-frame',
          { scale: 0.72, borderRadius: '24px' },
          {
            scale: 1,
            borderRadius: '8px',
            ease: 'none',
            scrollTrigger: {
              trigger: '.pinned-statement-section',
              start: 'top 65%',
              end: 'center center',
              scrub: true,
            },
          }
        );
      });

      // 4. SVG architecture stroke-dashoffset animation
      const paths = document.querySelectorAll('.arch-flow-line');
      paths.forEach((p) => {
        const len = p.getTotalLength ? p.getTotalLength() : 200;
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(p, {
          strokeDashoffset: 0,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.how-section',
            start: 'top 70%',
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  function handlePreviewMove(e) {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 6, ry: x * 8 });
  }

  const activeCase = USE_CASES[slideIdx];

  return (
    <AppLayout transparentHero>
      <div ref={rootRef} className="home-editorial">
        {/* 1. HERO (100vh) */}
        <section className="hero-section">
          <div className="hero-top-meta">
            <SectionLabel>LAND RECORDS WALLET · M0–M8</SectionLabel>
            <SectionLabel>SOLIDITY · IPFS · AES-256-GCM · OCR</SectionLabel>
          </div>

          <div className="hero-grid">
            <div className="hero-left">
              <p className="hero-summary">
                <strong>Terra Ledger</strong> is a tamper-evident land records wallet. It turns scanned deeds into encrypted IPFS records anchored to an append-only Ethereum smart contract so anyone can verify a file in seconds.
              </p>
              <div className="action-row mt-6">
                <Link to={isAuthenticated ? workspacePath : '/register'}>
                  <Button variant="primary" arrow>
                    {isAuthenticated ? 'Open Workspace' : 'Get Started'}
                  </Button>
                </Link>
                <Link to={isAuthenticated ? '/verify' : '/login'}>
                  <Button variant="ghost" arrow>
                    {isAuthenticated ? 'Verify a Deed' : 'Sign In'}
                  </Button>
                </Link>
              </div>
            </div>

            <div className="hero-right">
              <h1 className="hero-headline">
                <span className="hero-line-mask">
                  <span className="hero-reveal-line">TRUSTED</span>
                </span>
                <span className="hero-line-mask">
                  <span className="hero-reveal-line">LAND DEEDS,</span>
                </span>
                <span className="hero-line-mask">
                  <span className="hero-reveal-line">VERIFIED.</span>
                </span>
              </h1>
            </div>
          </div>
        </section>

        {/* 2. PROOF STRIP (MARQUEE) */}
        <Marquee
          items={[
            'SOLIDITY ON HARDHAT',
            'WEB3J GATEWAY',
            'AES-256-GCM BEFORE IPFS',
            'NO PERSONAL DATA ON-CHAIN',
            'EIP-191 PERSONAL_SIGN',
            'TESSERACT + OPENCV OCR',
            'SHA-256 VERIFICATION',
          ]}
        />

        {/* 3. WHY IT IS USED — DARK SECTION WITH WORD REVEAL */}
        <section className="problem-section section-dark">
          <div className="section-inner">
            <SectionLabel dark>01 — WHY TERRA LEDGER EXISTS</SectionLabel>
            <p className="problem-statement-text">
              Paper deeds are easy to alter and slow to verify. Putting raw scans on public IPFS leaks private owner details, while storing personal data on-chain violates privacy. Terra Ledger encrypts every file before storage, keeps personal data in access-controlled MySQL, and anchors only cryptographic proof on-chain.
            </p>
            <div className="problem-stats">
              <StatBlock value="0" label="PII FIELDS ON-CHAIN" />
              <StatBlock value="100%" label="CLIENT-ENCRYPTED IPFS" />
              <StatBlock value="1 BIT" label="DETECTS ANY ALTERATION" />
            </div>
          </div>
        </section>

        {/* 4. PINNED STATEMENT */}
        <section className="pinned-statement-section">
          <div className="section-inner pinned-statement-inner">
            <SectionLabel>02 — CRYPTOGRAPHIC EVIDENCE, NOT HYPE</SectionLabel>
            <div className="pinned-statement-row">
              <span className="condensed-word">WE ANCHOR</span>
              <div className="pinned-insert-frame">
                <span className="mono-tag">(SHA-256)</span>
                <strong>f3eb5c67…726d22</strong>
                <span className="mono-tag">IMMUTABLE PROOF</span>
              </div>
              <span className="condensed-word">EVERY DEED</span>
            </div>
          </div>
        </section>

        {/* 5. WHAT IT DOES — NUMBERED FEATURE ROWS */}
        <section className="features-section">
          <div className="section-inner">
            <div className="section-head-split">
              <SectionLabel>03 — WHAT IT DOES</SectionLabel>
              <h2 className="section-h2">Five layers from paper scan to verified title history.</h2>
            </div>

            <div className="feature-rows">
              {FEATURES.map((f, i) => (
                <div
                  key={f.idx}
                  className={`feature-row ${activeFeature === i ? 'feature-row-active' : ''}`}
                  onMouseEnter={() => setActiveFeature(i)}
                >
                  <span className="mono-tag feature-idx">{f.idx}</span>
                  <h3 className="feature-title">{f.title}</h3>
                  <p className="feature-desc">{f.desc}</p>
                  <div className="feature-stat">
                    <span className="feature-stat-val">{f.stat}</span>
                    <span className="mono-tag">({f.statLabel})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. HOW IT WORKS — STEPS + ANIMATED SVG ARCHITECTURE */}
        <section className="how-section section-dark">
          <div className="section-inner">
            <div className="section-head-split">
              <SectionLabel dark>04 — HOW IT IS USED</SectionLabel>
              <h2 className="section-h2 section-h2-dark">Four deliberate steps. Role-checked at API and contract.</h2>
            </div>

            <div className="how-grid">
              <div className="how-steps-col">
                {HOW_STEPS.map((st, idx) => (
                  <StepCard
                    key={st.title}
                    index={idx + 1}
                    total={HOW_STEPS.length}
                    badge={st.badge}
                    title={st.title}
                    description={st.description}
                    active={activeStep === idx}
                    onSelect={() => setActiveStep(idx)}
                  />
                ))}
              </div>

              <div className="how-diagram-col">
                <span className="mono-tag">(ARCHITECTURE DATA FLOW)</span>
                <svg viewBox="0 0 520 340" className="arch-svg" role="img" aria-label="Terra Ledger architecture flow">
                  <rect x="20" y="24" width="140" height="64" rx="4" className="arch-box" />
                  <text x="90" y="52" textAnchor="middle" className="arch-title">REACT WALLET</text>
                  <text x="90" y="72" textAnchor="middle" className="arch-sub">EIP-191 + Upload</text>

                  <path d="M 160 56 L 210 56" className="arch-flow-line" />

                  <rect x="210" y="24" width="150" height="64" rx="4" className="arch-box arch-box-accent" />
                  <text x="285" y="52" textAnchor="middle" className="arch-title">SPRING BOOT API</text>
                  <text x="285" y="72" textAnchor="middle" className="arch-sub">JWT + AES-256-GCM</text>

                  <path d="M 285 88 L 285 136" className="arch-flow-line" />
                  <path d="M 360 56 L 405 56" className="arch-flow-line" />

                  <rect x="405" y="24" width="95" height="64" rx="4" className="arch-box" />
                  <text x="452" y="52" textAnchor="middle" className="arch-title">OCR</text>
                  <text x="452" y="72" textAnchor="middle" className="arch-sub">Tesseract</text>

                  <rect x="20" y="136" width="140" height="64" rx="4" className="arch-box" />
                  <text x="90" y="164" textAnchor="middle" className="arch-title">MYSQL 8.4</text>
                  <text x="90" y="184" textAnchor="middle" className="arch-sub">PII + Audit + Cache</text>

                  <path d="M 210 168 L 160 168" className="arch-flow-line" />

                  <rect x="210" y="136" width="150" height="64" rx="4" className="arch-box" />
                  <text x="285" y="164" textAnchor="middle" className="arch-title">KUBO IPFS</text>
                  <text x="285" y="184" textAnchor="middle" className="arch-sub">Encrypted Ciphertext</text>

                  <path d="M 285 200 L 285 248" className="arch-flow-line" />

                  <rect x="140" y="248" width="290" height="68" rx="4" className="arch-box" />
                  <text x="285" y="278" textAnchor="middle" className="arch-title">LANDREGISTRY.SOL (EVM)</text>
                  <text x="285" y="298" textAnchor="middle" className="arch-sub">recordId · version · CID · sha256 · approver</text>
                </svg>
                <p className="how-diagram-caption">
                  Active step: <strong>{HOW_STEPS[activeStep].title}</strong> — {HOW_STEPS[activeStep].description}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. LIVE PRODUCT PREVIEW */}
        <section className="preview-section">
          <div className="section-inner">
            <div className="section-head-split">
              <SectionLabel>05 — VERIFICATION ENGINE PREVIEW</SectionLabel>
              <h2 className="section-h2">Instant cryptographic verdict. Honest boundaries.</h2>
            </div>

            <div className="action-row mb-5">
              <Button
                size="sm"
                variant={previewMode === 'match' ? 'primary' : 'ghost'}
                onClick={() => setPreviewMode('match')}
              >
                Simulate Original File (MATCH)
              </Button>
              <Button
                size="sm"
                variant={previewMode === 'mismatch' ? 'danger' : 'ghost'}
                onClick={() => setPreviewMode('mismatch')}
              >
                Simulate 1-Byte Tamper (MISMATCH)
              </Button>
            </div>

            <div
              className="preview-device-frame"
              onMouseMove={handlePreviewMove}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
              style={{
                transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              <div className="preview-device-bar">
                <span className="mono-tag">(POST /api/verify)</span>
                <span className="mono-tag">LANDREGISTRY.GETLATEST()</span>
              </div>
              <div className={`verify-result ${previewMode}`}>
                <h3>
                  {previewMode === 'match'
                    ? 'MATCH — Identical to the Approved File'
                    : 'MISMATCH — Different from the Approved File'}
                </h3>
                <div className="grid-2 mt-4">
                  <div>
                    <div className="mono-tag">(COMPUTED SHA-256)</div>
                    <div className="mono-code">
                      {previewMode === 'match'
                        ? '1500a77d1facfd32db51cc818422607bbb44ca4d7360f28e0bdf959cbb9b83b9'
                        : '1cdc9b757914955b5ce6e712c10e99fe42d7e3a969a23b237aeb0ed8b6378525'}
                    </div>
                  </div>
                  <div>
                    <div className="mono-tag">(ON-CHAIN CONTRACT HASH)</div>
                    <div className="mono-code">
                      1500a77d1facfd32db51cc818422607bbb44ca4d7360f28e0bdf959cbb9b83b9
                    </div>
                  </div>
                </div>
                <div className="disclaimer-banner">
                  <strong>Notice:</strong> A match proves the digital file has not changed since officer approval. It does not prove paper authenticity or legal ownership.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. TRUST / TECH / SECURITY */}
        <section className="trust-section">
          <div className="section-inner">
            <SectionLabel>06 — SECURITY & TRUST BOUNDARIES</SectionLabel>
            <div className="trust-grid">
              <div className="trust-item">
                <span className="mono-tag">(PRIVACY)</span>
                <h4>Zero PII On-Chain</h4>
                <p>Only recordId, version, IPFS CID, SHA-256, approver address, and timestamp touch the blockchain.</p>
              </div>
              <div className="trust-item">
                <span className="mono-tag">(REPLAY & EXPIRY)</span>
                <h4>One-Time EIP-191 Nonces</h4>
                <p>Auth challenges and transfer signing requests reject expired, tampered, replayed, or wrong-signer signatures.</p>
              </div>
              <div className="trust-item">
                <span className="mono-tag">(DUAL ENFORCEMENT)</span>
                <h4>API + Contract Checks</h4>
                <p>Spring Security guards every route while LandRegistry.sol independently reverts non-officer or non-registrar transactions.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 9. USE-CASE SLIDER */}
        <section className="slider-section section-dark">
          <div className="section-inner">
            <div className="slider-head">
              <SectionLabel dark>07 — WHO IT IS FOR</SectionLabel>
              <span className="mono-tag">
                0{slideIdx + 1}/0{USE_CASES.length}
              </span>
            </div>

            <div className="slider-progress-track">
              <div
                className="slider-progress-fill"
                style={{ width: `${((slideIdx + 1) / USE_CASES.length) * 100}%` }}
              />
            </div>

            <div className="slider-body">
              <span className="mono-tag mono-tag-accent">({activeCase.role})</span>
              <h2 className="slider-headline">{activeCase.headline}</h2>
              <p className="slider-desc">{activeCase.body}</p>
              <div className="action-row mt-6">
                <Link to={isAuthenticated ? activeCase.ctaTo : '/login'}>
                  <Button variant="accent" arrow>
                    {activeCase.ctaLabel}
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  className="btn-ghost-dark"
                  onClick={() => setSlideIdx((i) => (i + 1) % USE_CASES.length)}
                >
                  Next Role →
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* 10. FINAL CTA (FULL-SCREEN DARK) */}
        <section className="final-cta-section section-dark">
          <div className="section-inner final-cta-inner">
            <SectionLabel dark>08 — START NOW</SectionLabel>
            <h2 className="final-cta-title">ANCHOR YOUR FIRST LAND RECORD.</h2>
            <Link to={isAuthenticated ? workspacePath : '/register'}>
              <Button variant="accent" arrow>
                {isAuthenticated ? 'Enter Workspace' : 'Create Citizen Account'}
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
