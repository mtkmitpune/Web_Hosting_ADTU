import React from 'react';
import SectionCard from '../components/SectionCard';
import '../styles/sections.css';

const admissionsSections = [
  {
    title: 'Admission FAQ',
    description:
      'Frequently asked questions, eligibility queries, and important answers for applicants.',
    filePath:
      'client/src/page_content/AdmissionsSection/admission_faq/AdmissionFAQ.jsx',
    tag: 'Admissions',
  },
];

const Admissions = () => {
  return (
    <div>
      <div className="page-heading">
        <h1>Admissions Content</h1>
        <p>Centralise the key information published on the admissions pages.</p>
      </div>

      <div className="section-grid">
        {admissionsSections.map((section) => (
          <SectionCard key={section.title} {...section} />
        ))}
      </div>
    </div>
  );
};

export default Admissions;









