import React from 'react';
import SectionCard from '../components/SectionCard';
import '../styles/sections.css';

const contactSections = [
  {
    title: 'Contact Information & Forms',
    description:
      'Manage institutional address, phone numbers, emails, and enquiry form handling.',
    filePath: 'client/src/page_content/contact_us/ContactUs.jsx',
    tag: 'Contact',
  },
];

const Contact = () => {
  return (
    <div>
      <div className="page-heading">
        <h1>Contact Management</h1>
        <p>Keep campus contact channels up to date for students and parents.</p>
      </div>

      <div className="section-grid">
        {contactSections.map((section) => (
          <SectionCard key={section.title} {...section} />
        ))}
      </div>
    </div>
  );
};

export default Contact;




























