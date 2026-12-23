import { Link } from "react-router-dom";
import { Container } from "react-bootstrap";
import {
  AlertTriangle, ArrowRight, Banknote, Fish, Fingerprint, Globe, KeyRound, MessageSquareWarning, ShieldCheck, Smartphone, Wifi
} from "lucide-react";

const tips = [
  { icon: Fish, title: "Spot phishing", points: ["Check the sender's real address, not just the name.", "Never open unexpected attachments or shortened links.", "Banks never ask for your PIN or OTP by SMS, call or email."] },
  { icon: KeyRound, title: "Secure your accounts", points: ["Use a unique password for every important account.", "Turn on two-factor authentication (2FA) everywhere.", "Use a password manager instead of writing passwords down."] },
  { icon: Banknote, title: "Avoid financial fraud", points: ["Verify payment requests by calling the person directly.", "Be careful with \"too good to be true\" offers and prizes.", "Enable instant SMS alerts for every bank transaction."] },
  { icon: Fingerprint, title: "Protect your identity", points: ["Do not share copies of your ID card on social media.", "Watermark ID copies with the purpose and date.", "Review which SIMs are registered on your ID regularly."] },
  { icon: MessageSquareWarning, title: "Handle harassment", points: ["Do not respond to threats or blackmail.", "Take screenshots with dates and usernames visible.", "Block and report the account, then report it here."] },
  { icon: Smartphone, title: "Keep devices safe", points: ["Install updates for your phone, OS and apps promptly.", "Only install apps from official app stores.", "Lock your device with a PIN or biometrics."] },
  { icon: Wifi, title: "Use networks wisely", points: ["Avoid banking on public Wi-Fi networks.", "Change the default password of your home router.", "Use a trusted VPN when you must use public Wi-Fi."] },
  { icon: Globe, title: "Browse safely", points: ["Check the website address before entering details.", "Look for HTTPS, but remember it does not mean a site is honest.", "Log out of shared or public computers."] }
];

const steps = [
  "Stay calm and do not delete any messages, emails or files.",
  "Take screenshots of conversations, transactions and profiles.",
  "Change your passwords and enable 2FA on affected accounts.",
  "Contact your bank immediately if money or cards are involved.",
  "Report the incident on CyberReport with all available evidence."
];

export default function Awareness() {
  return (
    <>
      <section className="cy-page-hero">
        <div className="cy-grid-bg" aria-hidden="true" />
        <Container className="position-relative text-center" style={{ maxWidth: 760 }}>
          <span className="cy-pill mb-3"><ShieldCheck size={15} /> Cyber safety awareness</span>
          <h1 className="cy-hero-title fs-1">Simple habits that keep you <span className="cy-gradient-text">safe online</span></h1>
          <p className="cy-muted mt-3">Most cyber incidents can be prevented with a few good practices. Share these tips with your family, friends and colleagues.</p>
        </Container>
      </section>

      <section className="cy-section pt-4">
        <Container>
          <div className="row g-4">
            {tips.map(t => (
              <div className="col-md-6 col-xl-3" key={t.title}>
                <div className="cy-card h-100 p-4">
                  <span className="cy-feature-icon"><t.icon size={22} /></span>
                  <h5 className="mt-3 mb-3">{t.title}</h5>
                  <ul className="cy-check-list small mb-0">
                    {t.points.map(p => <li key={p}>{p}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4 mt-2">
            <div className="col-lg-7">
              <div className="cy-card p-4 h-100">
                <div className="cy-eyebrow mb-2">If it happens to you</div>
                <h3 className="h4 mb-4">What to do right after a cyber incident</h3>
                <ol className="cy-num-list mb-0">
                  {steps.map(s => <li key={s}>{s}</li>)}
                </ol>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="cy-card cy-warning-card p-4 h-100 d-flex flex-column">
                <AlertTriangle size={28} />
                <h3 className="h5 mt-3">Emergency or ongoing financial loss?</h3>
                <p className="cy-text-soft small">
                  Call your bank's official helpline to block cards or accounts first, then contact your national cybercrime authority.
                  CyberReport helps you document and track the case. It is not an emergency service.
                </p>
                <Link to="/register" className="btn btn-primary cy-btn mt-auto align-self-start">Report an incident <ArrowRight size={16} /></Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
