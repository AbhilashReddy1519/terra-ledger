/**
 * pages/DesignSystemPage.jsx
 *
 * Phase 2 Deliverable (/design-system):
 * Showcases every Paper + Ink color token, typography scale, and core UI primitive.
 */

import AppLayout from '../components/AppLayout.jsx';
import SectionLabel from '../components/SectionLabel.jsx';
import Button from '../components/Button.jsx';
import Card from '../components/Card.jsx';
import Input from '../components/Input.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatBlock from '../components/StatBlock.jsx';
import StepCard from '../components/StepCard.jsx';
import Marquee from '../components/Marquee.jsx';
import Skeleton from '../components/Skeleton.jsx';

const SWATCHES = [
  { name: '--bg',           desc: 'Warm grey paper',     varName: 'var(--bg)' },
  { name: '--surface',      desc: 'Elevated paper',      varName: 'var(--surface)' },
  { name: '--ink',          desc: 'Primary ink',         varName: 'var(--ink)' },
  { name: '--bg-dark',      desc: 'Inverted section',    varName: 'var(--bg-dark)' },
  { name: '--text-on-dark', desc: 'Cream text on dark',  varName: 'var(--text-on-dark)' },
  { name: '--muted',        desc: 'Secondary metadata',  varName: 'var(--muted)' },
  { name: '--accent',       desc: 'Sharp accent (10%)',  varName: 'var(--accent)' },
];

export default function DesignSystemPage() {
  return (
    <AppLayout>
      <div className="dashboard-welcome">
        <SectionLabel>PHASE 02 — DESIGN SYSTEM</SectionLabel>
        <h1 className="ds-hero-title">Paper + Ink</h1>
        <p className="ds-lead">
          Single source of truth for Terra Ledger. Zero raw hex values downstream, 3 font families max, 8px spacing grid.
        </p>
      </div>

      <div className="section-stack">
        <Card title="01 / Color Tokens (60 / 30 / 10)">
          <div className="ds-swatch-grid">
            {SWATCHES.map((s) => (
              <div key={s.name} className="ds-swatch">
                <div className="ds-swatch-box" style={{ background: s.varName }} />
                <div className="mono-tag">{s.name}</div>
                <div className="ds-swatch-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="02 / Typography Scale">
          <div className="section-stack">
            <div>
              <SectionLabel>DISPLAY — SPACE GROTESK (CLAMP)</SectionLabel>
              <div className="ds-type-h2">Tamper-Evident Deeds</div>
            </div>
            <div>
              <SectionLabel>CONDENSED — ANTON ALL-CAPS</SectionLabel>
              <div className="ds-type-condensed">NO PERSONAL DATA ON-CHAIN</div>
            </div>
            <div>
              <SectionLabel>MONO MICRO-LABEL — JETBRAINS MONO</SectionLabel>
              <p className="mono-tag">(SHA-256 · AES-256-GCM · EIP-191 PERSONAL_SIGN)</p>
            </div>
          </div>
        </Card>

        <Card title="03 / Buttons, Badges & Inputs">
          <div className="action-row mb-4">
            <Button variant="primary" arrow>Primary Action</Button>
            <Button variant="accent" arrow>Accent Action</Button>
            <Button variant="ghost" arrow>Ghost Outline</Button>
            <Button variant="danger">Reject Record</Button>
            <Button size="sm" loading>Processing</Button>
          </div>
          <div className="action-row mb-5">
            <StatusBadge status="PENDING_REVIEW" />
            <StatusBadge status="APPROVED" />
            <StatusBadge status="COMMITTED" />
            <StatusBadge status="REJECTED" />
          </div>
          <div className="grid-2">
            <Input id="ds-sample" label="Survey Number" placeholder="SY-142/3A" />
            <Input id="ds-err" label="Validation State" error="Invalid Ethereum signature" defaultValue="0x00" />
          </div>
        </Card>

        <Card title="04 / Editorial Blocks & Skeletons">
          <div className="grid-2 mb-5">
            <StatBlock value="256-BIT" label="AES-GCM ENCRYPTION" />
            <StepCard
              index={1}
              total={4}
              badge="OCR + REVIEW"
              title="Upload & Extract"
              description="Python OpenCV + Tesseract extracts survey number, owner, area, and boundaries."
              active
            />
          </div>
          <div className="section-stack mb-4">
            <Skeleton height="1.5rem" width="60%" />
            <Skeleton height="1rem" width="90%" />
          </div>
        </Card>
      </div>

      <div className="mt-8">
        <Marquee items={['SOLIDITY', 'HARDHAT', 'WEB3J', 'AES-256-GCM', 'KUBO IPFS', 'EIP-191', 'TESSERACT OCR']} />
      </div>
    </AppLayout>
  );
}
