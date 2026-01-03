import type { ResumeData } from '@/lib/types';
import { Mail, Phone, MapPin } from 'lucide-react';

export function ResumePreview({ data }: { data: ResumeData }) {
  const { personalInfo, experience, education, skills } = data;

  return (
    <div id="resume-preview" className="bg-white text-gray-800 shadow-lg rounded-lg p-12 w-full max-w-4xl mx-auto font-body print:shadow-none print:rounded-none print:p-8 aspect-[8.5/11]">
      <header className="text-center border-b-2 border-gray-200 pb-6 mb-6">
        <h1 className="text-5xl font-bold text-primary font-headline">{personalInfo.name || "Your Name"}</h1>
        <div className="flex justify-center items-center gap-x-6 gap-y-2 mt-4 text-sm text-gray-600 flex-wrap">
          {personalInfo.email && <a href={`mailto:${personalInfo.email}`} className="flex items-center gap-2 hover:text-primary transition-colors">
            <Mail className="w-4 h-4" />
            <span>{personalInfo.email}</span>
          </a>}
          {personalInfo.phone && <a href={`tel:${personalInfo.phone}`} className="flex items-center gap-2 hover:text-primary transition-colors">
            <Phone className="w-4 h-4" />
            <span>{personalInfo.phone}</span>
          </a>}
          {personalInfo.address && <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{personalInfo.address}</span>
          </p>}
        </div>
      </header>

      <main>
        {personalInfo.summary && <section id="summary" className="mb-8">
          <h2 className="text-xl font-bold text-primary border-b border-gray-200 pb-2 mb-4 font-headline">Summary</h2>
          <p className="text-gray-700 leading-relaxed text-sm">{personalInfo.summary}</p>
        </section>}

        {experience.length > 0 && <section id="experience" className="mb-8">
          <h2 className="text-xl font-bold text-primary border-b border-gray-200 pb-2 mb-4 font-headline">Work Experience</h2>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-base font-semibold">{exp.jobTitle || "Job Title"}</h3>
                  <p className="text-xs text-gray-500">{exp.startDate} - {exp.endDate}</p>
                </div>
                <p className="text-sm font-medium text-gray-700">{exp.company || "Company"}</p>
                {exp.description && <ul className="mt-2 list-disc list-inside text-gray-600 space-y-1 text-sm">
                  {exp.description.split('\n').map((line, index) => line.trim() && <li key={index}>{line.replace(/^- /, '')}</li>)}
                </ul>}
              </div>
            ))}
          </div>
        </section>}

        {education.length > 0 && <section id="education" className="mb-8">
          <h2 className="text-xl font-bold text-primary border-b border-gray-200 pb-2 mb-4 font-headline">Education</h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id}>
                <div className="flex justify-between items-baseline">
                  <h3 className="text-base font-semibold">{edu.institution || "Institution"}</h3>
                  <p className="text-xs text-gray-500">{edu.graduationDate}</p>
                </div>
                <p className="text-sm font-medium text-gray-700">{edu.degree || "Degree"}</p>
              </div>
            ))}
          </div>
        </section>}

        {skills.content && <section id="skills">
          <h2 className="text-xl font-bold text-primary border-b border-gray-200 pb-2 mb-4 font-headline">Skills</h2>
          <div className="text-gray-700 leading-relaxed text-sm flex flex-wrap gap-2">
            {skills.content.split(',').map((skill, index) => skill.trim() && (
                <span key={index} className="bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-xs">
                    {skill.trim()}
                </span>
            ))}
          </div>
        </section>}
      </main>
    </div>
  );
}
