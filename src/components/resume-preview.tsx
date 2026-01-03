import type { ResumeData, Template } from '@/lib/types';
import { Mail, Phone, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ResumePreviewProps {
  data: ResumeData;
  template: Template;
}

export function ResumePreview({ data, template = 'classic' }: ResumePreviewProps) {
  const { personalInfo, experience, education, projects, skills } = data;

  const templates = {
    classic: {
      container: "bg-white text-gray-800 shadow-lg",
      header: "text-center border-b-2 border-gray-200 pb-6 mb-6",
      headerName: "text-5xl font-bold text-primary font-headline",
      contactInfo: "flex justify-center items-center gap-x-6 gap-y-2 mt-4 text-sm text-gray-600 flex-wrap",
      sectionTitle: "text-xl font-bold text-primary border-b border-gray-200 pb-2 mb-4 font-headline",
      sectionContent: "text-gray-700 leading-relaxed text-sm",
      jobTitle: "text-base font-semibold",
      company: "text-sm font-medium text-gray-700",
      date: "text-xs text-gray-500",
      descriptionList: "mt-2 list-disc list-inside text-gray-600 space-y-1 text-sm",
      skillTag: "bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-xs",
    },
    modern: {
      container: "bg-gray-50 text-gray-900 shadow-xl",
      header: "text-left bg-primary text-primary-foreground p-8 mb-8 -mx-12 -mt-12 rounded-t-lg",
      headerName: "text-4xl font-bold font-headline",
      contactInfo: "flex items-center gap-x-6 gap-y-2 mt-3 text-sm text-primary-foreground/90 flex-wrap",
      sectionTitle: "text-lg font-bold uppercase tracking-wider text-primary/80 border-b-2 border-primary/20 pb-1 mb-4 font-headline",
      sectionContent: "text-gray-800 text-sm",
      jobTitle: "text-base font-semibold text-gray-800",
      company: "text-sm font-medium text-primary",
      date: "text-xs text-gray-500",
      descriptionList: "mt-2 text-gray-700 space-y-1 text-sm pl-4",
      skillTag: "bg-primary/10 text-primary rounded-md px-2.5 py-0.5 text-xs font-medium",
    },
  };

  const t = templates[template];

  return (
    <div id="resume-preview" className={cn("rounded-lg p-12 w-full max-w-4xl mx-auto font-body print:shadow-none print:rounded-none print:p-8 aspect-[8.5/11]", t.container)}>
      <header className={t.header}>
        <h1 className={t.headerName}>{personalInfo.name || "Your Name"}</h1>
        <div className={t.contactInfo}>
          {personalInfo.email && <a href={`mailto:${personalInfo.email}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Mail className="w-4 h-4" />
            <span>{personalInfo.email}</span>
          </a>}
          {personalInfo.phone && <a href={`tel:${personalInfo.phone}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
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
          <h2 className={t.sectionTitle}>Summary</h2>
          <p className={t.sectionContent}>{personalInfo.summary}</p>
        </section>}

        {experience.length > 0 && <section id="experience" className="mb-8">
          <h2 className={t.sectionTitle}>Work Experience</h2>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline">
                  <h3 className={t.jobTitle}>{exp.jobTitle || "Job Title"}</h3>
                  <p className={t.date}>{exp.startDate} - {exp.endDate}</p>
                </div>
                <p className={t.company}>{exp.company || "Company"}</p>
                {exp.description && <ul className={t.descriptionList}>
                  {exp.description.split('\n').map((line, index) => line.trim() && <li key={index}>{line.replace(/^- /, '')}</li>)}
                </ul>}
              </div>
            ))}
          </div>
        </section>}
        
        {projects && projects.length > 0 && <section id="projects" className="mb-8">
          <h2 className={t.sectionTitle}>Projects</h2>
          <div className="space-y-6">
            {projects.map((proj) => (
              <div key={proj.id}>
                <h3 className={t.jobTitle}>{proj.name || "Project Name"}</h3>
                {proj.description && <p className={cn(t.sectionContent, "mt-1")}>{proj.description}</p>}
              </div>
            ))}
          </div>
        </section>}

        {education.length > 0 && <section id="education" className="mb-8">
          <h2 className={t.sectionTitle}>Education</h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <div key={edu.id}>
                <div className="flex justify-between items-baseline">
                  <h3 className={t.jobTitle}>{edu.institution || "Institution"}</h3>
                  <p className={t.date}>{edu.graduationDate}</p>
                </div>
                <p className={t.company}>{edu.degree || "Degree"}</p>
              </div>
            ))}
          </div>
        </section>}

        {skills.content && <section id="skills">
          <h2 className={t.sectionTitle}>Skills</h2>
          <div className={cn("leading-relaxed flex flex-wrap gap-2", t.sectionContent)}>
            {skills.content.split(',').map((skill, index) => skill.trim() && (
                <span key={index} className={t.skillTag}>
                    {skill.trim()}
                </span>
            ))}
          </div>
        </section>}
      </main>
    </div>
  );
}
