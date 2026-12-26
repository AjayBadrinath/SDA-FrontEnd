import pdf from './assets/company_profile.pdf';
import { Footer } from './Footer';
import PartnerCertificateSection from './PartnerCertificateSection';

function CompanyProfile() {
  return (
    <>
      <div className='profile-page flex flex-col z-0 justify-center text-xl sm:text-3xl text-white text-center font-extrabold'>
        <h2 className='mt-5 text-align: center'>Company Profile</h2>
        <div className='profile-actions'>
          <a href={pdf} download="Smart-Drives-Automation-Profile.pdf" className='panel-quote-cta'>
            Download Profile (PDF)
          </a>
          <a href={pdf} target="_blank" rel="noopener noreferrer" className='profile-secondary-btn'>
            Open in New Tab ↗
          </a>
        </div>

        <div className="profile-document shadow-[0_0_30px_aqua] z-0 m-auto mt-6 flex items-center">
          <iframe src={pdf} title="Smart Drives Automation Company Profile" width="100%" height="100%"></iframe>
        </div>
      </div>
      <PartnerCertificateSection />
      <hr />
      <Footer />
    </>
  );
}

export default CompanyProfile;
