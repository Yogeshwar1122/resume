
import type { ResumeData, Template } from '@/lib/types';
import { Mail, Phone, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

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
      header: "text-left bg-primary text-primary-foreground p-8 mb-8",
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
    minimalist: {
      container: "bg-white text-gray-700",
      header: "text-left pb-6 mb-6",
      headerName: "text-4xl font-light tracking-wider font-headline",
      contactInfo: "flex flex-col items-start gap-1 mt-4 text-xs text-gray-500",
      sectionTitle: "text-sm font-semibold uppercase tracking-widest text-gray-500 mb-3",
      sectionContent: "text-gray-600 leading-normal text-sm",
      jobTitle: "text-base font-medium",
      company: "text-sm text-gray-600",
      date: "text-xs text-gray-400",
      descriptionList: "mt-1 text-gray-600 space-y-1 text-sm",
      skillTag: "border border-gray-300 text-gray-600 rounded-sm px-2 py-0.5 text-xs",
    },
    bold: {
      container: "bg-white text-gray-800 shadow-lg",
      header: "text-center bg-gray-900 text-white p-8 mb-8",
      headerName: "text-5xl font-extrabold tracking-tight font-headline",
      contactInfo: "flex justify-center items-center gap-x-6 gap-y-2 mt-4 text-sm text-gray-300 flex-wrap",
      sectionTitle: "text-2xl font-extrabold text-gray-800 pb-2 mb-4 font-headline uppercase",
      sectionContent: "text-gray-700 text-sm",
      jobTitle: "text-lg font-bold",
      company: "text-base font-medium text-gray-700",
      date: "text-sm text-gray-500 font-medium",
      descriptionList: "mt-2 list-disc list-outside ml-5 text-gray-600 space-y-1.5 text-sm",
      skillTag: "bg-gray-800 text-white rounded-md px-3 py-1 text-xs font-bold",
    },
    elegant: {
      container: "bg-white text-gray-700 font-serif",
      header: "text-center border-b-2 border-gray-300 pb-4 mb-6",
      headerName: "text-4xl font-normal tracking-widest text-gray-800 font-headline",
      contactInfo: "flex justify-center items-center gap-x-6 gap-y-2 mt-3 text-sm text-gray-500 flex-wrap",
      sectionTitle: "text-lg font-normal tracking-[0.2em] text-center text-gray-700 mb-4 uppercase",
      sectionContent: "text-gray-600 leading-relaxed text-sm",
      jobTitle: "text-base font-semibold italic",
      company: "text-sm text-gray-700",
      date: "text-xs text-gray-500",
      descriptionList: "mt-2 list-none text-gray-600 space-y-1 text-sm",
      skillTag: "border-b border-gray-400 text-gray-700 pb-0.5 text-sm",
    },
    'deep-purple': {
      container: "bg-purple-50 text-purple-900 shadow-lg",
      header: "text-left bg-purple-800 text-white p-8 mb-8",
      headerName: "text-4xl font-bold font-headline",
      contactInfo: "flex items-center gap-x-6 gap-y-2 mt-3 text-sm text-purple-200 flex-wrap",
      sectionTitle: "text-xl font-bold text-purple-800/90 border-b-2 border-purple-200 pb-1 mb-4 font-headline",
      sectionContent: "text-purple-800 text-sm",
      jobTitle: "text-base font-semibold text-purple-900",
      company: "text-sm font-medium text-purple-700",
      date: "text-xs text-purple-500",
      descriptionList: "mt-2 text-purple-800 space-y-1 text-sm pl-4",
      skillTag: "bg-purple-200 text-purple-800 rounded-md px-2.5 py-0.5 text-xs font-medium",
    },
    'forest-green': {
      container: "bg-green-50 text-green-900 shadow-lg",
      header: "text-center bg-green-800 text-white p-8 mb-8",
      headerName: "text-5xl font-bold font-headline",
      contactInfo: "flex justify-center items-center gap-x-6 gap-y-2 mt-4 text-sm text-green-200 flex-wrap",
      sectionTitle: "text-2xl font-bold text-green-900 border-b-2 border-green-700/30 pb-2 mb-4 font-headline",
      sectionContent: "text-green-800 text-sm",
      jobTitle: "text-lg font-semibold",
      company: "text-base text-green-800",
      date: "text-sm text-green-600",
      descriptionList: "mt-2 list-disc list-inside text-green-700 space-y-1 text-sm",
      skillTag: "bg-green-200 text-green-800 rounded-full px-3 py-1 text-xs",
    },
    'corporate-blue': {
      container: "bg-white text-gray-800 shadow-lg",
      // These are not used in the two-column layout, but are here for consistency
      header: "", headerName: "", contactInfo: "", sectionTitle: "", sectionContent: "",
      jobTitle: "", company: "", date: "", descriptionList: "", skillTag: "",
    },
    'creative-pink': {
      container: "bg-pink-50 text-pink-900 shadow-lg",
      header: "text-center p-8",
      headerName: "text-5xl font-bold font-headline text-pink-700",
      contactInfo: "flex justify-center items-center gap-x-6 gap-y-2 mt-4 text-sm text-pink-600 flex-wrap",
      sectionTitle: "text-xl font-bold text-pink-700 border-b-2 border-pink-200 pb-2 mb-4 font-headline",
      sectionContent: "text-pink-800 leading-relaxed text-sm",
      jobTitle: "text-base font-semibold",
      company: "text-sm font-medium text-pink-700",
      date: "text-xs text-pink-500",
      descriptionList: "mt-2 list-disc list-inside text-pink-600 space-y-1 text-sm",
      skillTag: "bg-pink-200 text-pink-800 rounded-full px-3 py-1 text-xs",
    },
    'tech-slate': {
      container: "bg-slate-900 text-slate-100 font-mono",
      header: "text-left border-b-2 border-slate-700 pb-6 mb-6",
      headerName: "text-4xl font-bold text-cyan-400 font-headline",
      contactInfo: "flex items-center gap-x-6 gap-y-2 mt-4 text-sm text-slate-400 flex-wrap",
      sectionTitle: "text-lg font-semibold text-cyan-400 mb-3",
      sectionContent: "text-slate-300 leading-relaxed text-sm",
      jobTitle: "text-base font-semibold text-white",
      company: "text-sm font-medium text-slate-300",
      date: "text-xs text-slate-500",
      descriptionList: "mt-2 list-disc list-inside text-slate-400 space-y-1 text-sm",
      skillTag: "bg-slate-700 text-cyan-300 rounded-md px-3 py-1 text-xs",
    },
    'academic-gray': {
      container: "bg-white text-gray-800 border border-gray-300",
      header: "text-center border-b border-gray-300 pb-4 mb-6",
      headerName: "text-4xl font-serif font-medium text-gray-800",
      contactInfo: "flex justify-center items-center gap-x-6 gap-y-2 mt-3 text-sm text-gray-600 flex-wrap",
      sectionTitle: "text-base font-semibold uppercase tracking-wider border-b border-gray-300 pb-1 mb-3",
      sectionContent: "text-gray-700 leading-relaxed text-sm",
      jobTitle: "text-base font-medium",
      company: "text-sm text-gray-700",
      date: "text-xs text-gray-500",
      descriptionList: "mt-2 list-disc list-inside text-gray-600 space-y-1 text-sm",
      skillTag: "bg-gray-100 text-gray-800 border border-gray-300 rounded-sm px-2 py-0.5 text-xs",
    },
  };

  const t = templates[template as keyof typeof templates] || templates.classic;

  const pageStyles: React.CSSProperties = {
      width: '595pt',
      height: '842pt',
      padding: '50pt 40pt',
      boxSizing: 'border-box',
      overflow: 'hidden',
  };

  if (template === 'corporate-blue') {
    return (
     <div className="space-y-8">
        {/* Page 1 */}
        <div id="resume-preview-p1" style={pageStyles} className={cn("w-full max-w-4xl mx-auto font-body print:shadow-none print:rounded-none print:p-0", t.container)}>
          <div className="flex h-full">
            {/* Page 1: Left Column */}
            <div style={{ width: '65%', paddingRight: '20px' }}>
              <header className="flex items-center mb-8">
                <Avatar className="h-24 w-24 mr-6">
                  <AvatarImage src={personalInfo.avatarUrl || 'https://picsum.photos/seed/1/200/200'} alt={personalInfo.name} />
                  <AvatarFallback>{personalInfo.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-4xl font-bold text-slate-800 font-headline">{personalInfo.name || "Your Name"}</h1>
                  <p className="text-lg text-slate-600">{personalInfo.jobTitle || 'Job Title'}</p>
                </div>
              </header>

              <main>
                {personalInfo.summary && <section id="summary" className="mb-6">
                  <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider mb-2">Profile</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">{personalInfo.summary}</p>
                </section>}
                
                {experience.length > 0 && <section id="experience" className="mb-6">
                    <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider mb-2">Experience</h2>
                    <div className="space-y-4">
                    {experience.map((exp) => (
                        <div key={exp.id}>
                        <div className="flex justify-between items-baseline">
                            <h3 className="font-semibold text-slate-700">{exp.jobTitle || "Job Title"}</h3>
                            <p className="text-xs text-slate-500">{exp.startDate} - {exp.endDate}</p>
                        </div>
                        <p className="text-sm text-slate-600">{exp.company || "Company"}</p>
                        {exp.description && <ul className="mt-1 list-disc list-inside text-sm text-slate-600 space-y-1">
                            {exp.description.split('\n').map((line, index) => line.trim() && <li key={index}>{line.replace(/^- /, '')}</li>)}
                        </ul>}
                        </div>
                    ))}
                    </div>
                </section>}
              </main>
            </div>
            {/* Page 1: Right Column (Sidebar) */}
            <aside style={{ width: '35%'}} className="bg-slate-800 text-white p-8 h-full overflow-hidden box-border">
              <div className="flex flex-col h-full">
                <section id="contact" className="mb-8">
                  <h2 className="text-lg font-bold uppercase tracking-wider mb-4">Details</h2>
                  <div className="space-y-3 text-sm">
                    {personalInfo.email && <a href={`mailto:${personalInfo.email}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                      <Mail className="w-4 h-4" />
                      <span className="break-all">{personalInfo.email}</span>
                    </a>}
                    {personalInfo.phone && <a href={`tel:${personalInfo.phone}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                      <Phone className="w-4 h-4" />
                      <span>{personalInfo.phone}</span>
                    </a>}
                    {personalInfo.address && <p className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 mt-1 shrink-0" />
                      <span>{personalInfo.address}</span>
                    </p>}
                  </div>
                </section>
              </div>
            </aside>
          </div>
        </div>

        {/* Page 2 */}
        <div id="resume-preview-p2" style={pageStyles} className={cn("w-full max-w-4xl mx-auto font-body print:shadow-none print:rounded-none print:p-0", t.container)}>
            <div className="flex h-full">
                 {/* Page 2: Left Column */}
                <main style={{ width: '65%', paddingRight: '20px' }}>
                    {education.length > 0 && <section id="education" className="mb-6">
                        <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider mb-4">Education</h2>
                        <div className="space-y-4">
                            {education.map((edu) => (
                            <div key={edu.id}>
                                <h3 className="font-semibold">{edu.institution || "Institution"}</h3>
                                <p className="text-sm opacity-90">{edu.degree || "Degree"}</p>
                                <p className="text-xs opacity-70">{edu.graduationDate}</p>
                            </div>
                            ))}
                        </div>
                    </section>}

                     {projects && projects.length > 0 && <section id="projects" className="mb-8">
                        <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wider mb-2">Projects</h2>
                        <div className="space-y-4">
                        {projects.map((proj) => (
                            <div key={proj.id}>
                            <h3 className="font-semibold">{proj.name || "Project Name"}</h3>
                            {proj.description && <p className="text-sm mt-1">{proj.description}</p>}
                            </div>
                        ))}
                        </div>
                    </section>}
                </main>
                {/* Page 2: Right Column (Sidebar) */}
                 <aside style={{ width: '35%'}} className="bg-slate-800 p-8 h-full overflow-hidden box-border">
                    <div className="flex flex-col h-full">
                       {skills.content && <section id="skills" className="mb-8">
                            <h2 className="text-lg font-bold uppercase tracking-wider mb-4 text-white">Skills</h2>
                            <ul className="list-disc list-inside text-sm space-y-1 text-white">
                            {skills.content.split(',').map((skill, index) => skill.trim() && (
                                <li key={index}>
                                    {skill.trim()}
                                </li>
                            ))}
                            </ul>
                        </section>}
                    </div>
                 </aside>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
        {/* Page 1 */}
        <div id="resume-preview-p1" style={pageStyles} className={cn("w-full max-w-4xl mx-auto font-body print:shadow-none print:rounded-none print:p-0", t.container)}>
            <header className={cn(t.header, 'break-words')}>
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

            <main className="break-words">
                {personalInfo.summary && <section id="summary" className="mb-8">
                <h2 className={t.sectionTitle}>Summary</h2>
                <p className={t.sectionContent}>{personalInfo.summary}</p>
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
            </main>
        </div>

        {/* Page 2 */}
        <div id="resume-preview-p2" style={pageStyles} className={cn("w-full max-w-4xl mx-auto font-body print:shadow-none print:rounded-none print:p-0", t.container)}>
             <main className="break-words">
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
    </div>
  );
}

    