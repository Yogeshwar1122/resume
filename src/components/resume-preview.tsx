
import type { ResumeData, Template, Experience, Education, Project } from '@/lib/types';
import { Mail, Phone, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import React from 'react';

interface ResumePreviewProps {
  data: ResumeData;
  template: Template;
}

// --- Page Layout Component ---
interface PageProps {
  children: React.ReactNode;
  className?: string;
}

const Page = React.forwardRef<HTMLDivElement, PageProps>(({ children, className }, ref) => {
  const pageStyles: React.CSSProperties = {
    boxSizing: 'border-box',
    width: '210mm',
    minHeight: '297mm',
    padding: '24mm 20mm',
    pageBreakAfter: 'always',
    breakAfter: 'page',
    overflow: 'hidden',
  };

  return (
    <div ref={ref} style={pageStyles} className={cn("page bg-white shadow-lg print:shadow-none print:rounded-none", className)}>
      {children}
    </div>
  );
});
Page.displayName = "Page";


// --- Template Styles ---
const templates = {
    classic: {
      container: "text-gray-800",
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
      container: "bg-gray-50 text-gray-900",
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
     'corporate-blue': {
      container: "bg-white text-gray-800 font-body",
      pageContent: "flex h-full",
      mainColumn: "w-[65%] pr-[10mm] box-border",
      sidebarColumn: "w-[35%] box-border bg-slate-800 text-white -my-[24mm] -mr-[20mm] p-[24mm_20mm]",
      headerName: "text-4xl font-bold text-slate-800 font-headline",
      jobTitlePreview: "text-lg text-slate-600",
      sectionTitle: "text-lg font-bold text-slate-800 uppercase tracking-wider mb-2",
      sidebarSectionTitle: "text-lg font-bold uppercase tracking-wider mb-4 text-white",
      jobTitle: "font-semibold text-slate-700",
      company: "text-sm text-slate-600",
      date: "text-xs text-slate-500",
      descriptionList: "mt-1 list-disc list-inside text-sm text-slate-600 space-y-1",
      contactLink: "flex items-start gap-3 hover:opacity-80 transition-opacity",
      skillList: "text-sm list-inside list-disc space-y-1",
    },
};

type PageContent = {
    experience: Experience[];
    education: Education[];
    projects: Project[];
    skills?: boolean;
    summary?: boolean;
};

export function ResumePreview({ data, template = 'classic' }: ResumePreviewProps) {
  const { personalInfo, experience, education, projects, skills } = data;
  const t = templates[template as keyof typeof templates] || templates.classic;

  const MAX_PAGES = 4;
  // This is the core page logic. It creates an array of page objects.
  const pages: PageContent[] = Array.from({ length: MAX_PAGES }, () => ({
    experience: [], education: [], projects: [], skills: false, summary: false
  }));

  // This is where content is distributed to the pages.
  pages[0].summary = true;
  
  // --- CORRECT & SAFE .slice() LOGIC (NO FUNCTIONS) ---
  pages[0].experience = experience.slice(0, 2);
  pages[1].experience = experience.slice(2, 4);
  pages[2].experience = experience.slice(4, 6);
  pages[3].experience = experience.slice(6, 8);
  // --- END OF LOGIC ---
  
  // Assign other sections to page 2 (or flow them logically if needed)
  pages[1].education = education;
  pages[1].projects = projects;
  pages[0].skills = true; // Skills on page 1 sidebar
  


  // Filter out empty pages for rendering, but always render at least one.
  let pagesToRender = pages
  .filter(p =>
    p.summary ||
    p.experience.length > 0 ||
    p.education.length > 0 ||
    p.projects.length > 0 ||
    p.skills
  )
  .slice(0, MAX_PAGES);
   if (pagesToRender.length === 0) {
    pagesToRender.push({ experience: [], education: [], projects: [], skills: true, summary: true });
  }


  const renderExperience = (exp: Experience) => (
    <div key={exp.id} className="break-inside-avoid">
      <div className="flex justify-between items-baseline">
        <h3 className={cn(t.jobTitle)}>{exp.jobTitle}</h3>
        <p className={cn(t.date)}>{exp.startDate} - {exp.endDate}</p>
      </div>
      <p className={cn(t.company)}>{exp.company}</p>
      {exp.description && <ul className={cn(t.descriptionList)}>
        {exp.description.split('\n').map((line, index) => line.trim() && <li key={index}>{line.replace(/^- /, '')}</li>)}
      </ul>}
    </div>
  );
  
  const renderEducation = (edu: Education) => (
     <div key={edu.id} className="break-inside-avoid">
        <div className="flex justify-between items-baseline">
          <h3 className={cn(t.jobTitle as string)}>{edu.institution}</h3>
          <p className={cn(t.date as string)}>{edu.graduationDate}</p>
        </div>
        <p className={cn(t.company as string)}>{edu.degree}</p>
      </div>
  );
  
  const renderProjects = (proj: Project) => (
      <div key={proj.id} className="break-inside-avoid">
        <h3 className={cn(t.jobTitle as string)}>{proj.name}</h3>
        {proj.description && <p className={cn(t.sectionContent as string, "mt-1")}>{proj.description}</p>}
      </div>
  );

  const renderSkills = (skillsItems: string[], isSidebar: boolean) => {
    if(isSidebar) {
        const corpT = templates['corporate-blue'];
        if (!skillsItems || skillsItems.length === 0) return null;
        
        const midpoint = Math.ceil(skillsItems.length / 2);
        const col1 = skillsItems.slice(0, midpoint);
        const col2 = skillsItems.slice(midpoint);

        return (
             <div className="grid grid-cols-2 gap-x-4">
                <ul className={corpT.skillList}>
                    {col1.map((skill, i) => <li key={`col1-${i}`}>{skill}</li>)}
                </ul>
                <ul className={corpT.skillList}>
                    {col2.map((skill, i) => <li key={`col2-${i}`}>{skill}</li>)}
                </ul>
            </div>
        );
    }
    return (
     <div className={cn("leading-relaxed flex flex-wrap gap-2", t.sectionContent)}>
        {skillsItems.map((skill, index) => (
            <span key={index} className={cn(t.skillTag as string)}>
                {skill}
            </span>
        ))}
      </div>
    );
  };


  if (template === 'corporate-blue') {
    const corpT = templates['corporate-blue'];
    return (
      <div className="space-y-4 print:space-y-0 font-body">
        {pagesToRender.map((page, pageIndex) => (
          <Page key={pageIndex} className={corpT.container}>
            <div className={corpT.pageContent}>
                <main className={corpT.mainColumn}>
                   {pageIndex === 0 && (
                     <>
                        <header className="flex items-center mb-8">
                            <Avatar className="h-24 w-24 mr-6">
                                <AvatarImage src={personalInfo.avatarUrl || `https://picsum.photos/seed/${personalInfo.name}/200/200`} alt={personalInfo.name} />
                                <AvatarFallback>{personalInfo.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <h1 className={corpT.headerName}>{personalInfo.name}</h1>
                                <p className={corpT.jobTitlePreview}>{personalInfo.jobTitle}</p>
                            </div>
                        </header>
                         {personalInfo.summary && page.summary && <section id="summary" className="mb-6">
                            <h2 className={corpT.sectionTitle}>Profile</h2>
                            <p className="text-sm text-slate-600 leading-relaxed">{personalInfo.summary}</p>
                        </section>}
                     </>
                   )}

                  {page.experience.length > 0 && <section className="mb-6">
                      <h2 className={corpT.sectionTitle}>Experience {pageIndex > 0 && page.experience.length > 0 && "(Continued)"}</h2>
                      <div className="space-y-4">{page.experience.map(renderExperience)}</div>
                  </section>}

                   {page.education.length > 0 && <section className="mb-6">
                      <h2 className={corpT.sectionTitle}>Education</h2>
                      <div className="space-y-4">{page.education.map(renderEducation)}</div>
                  </section>}

                   {page.projects.length > 0 && <section className="mb-6">
                      <h2 className={corpT.sectionTitle}>Projects</h2>
                      <div className="space-y-4">{page.projects.map(renderProjects)}</div>
                  </section>}
                </main>
                <aside className={corpT.sidebarColumn}>
                    <div className="break-words">
                        {pageIndex === 0 && (
                            <section id="contact" className="mb-8">
                                <h2 className={corpT.sidebarSectionTitle}>Details</h2>
                                <ul className="space-y-3 text-sm">
                                    {personalInfo.email && 
                                        <li className="flex items-start gap-3">
                                            <Mail className="w-4 h-4 shrink-0 mt-1" /> 
                                            <a href={`mailto:${personalInfo.email}`} className="hover:opacity-80 transition-opacity break-all">{personalInfo.email}</a>
                                        </li>
                                    }
                                    {personalInfo.phone && 
                                        <li className="flex items-start gap-3">
                                            <Phone className="w-4 h-4 shrink-0 mt-1" /> 
                                            <a href={`tel:${personalInfo.phone}`} className="hover:opacity-80 transition-opacity whitespace-nowrap">{personalInfo.phone}</a>
                                        </li>
                                    }
                                    {personalInfo.address && 
                                        <li className="flex items-start gap-3">
                                            <MapPin className="w-4 h-4 shrink-0 mt-1" /> 
                                            <span>{personalInfo.address}</span>
                                        </li>
                                    }
                                </ul>
                            </section>
                        )}
                         {page.skills && skills.items.length > 0 && (
                            <section>
                                <h2 className={corpT.sidebarSectionTitle}>Skills</h2>
                                {renderSkills(skills.items, true)}
                            </section>
                        )}
                    </div>
                </aside>
            </div>
          </Page>
        ))}
      </div>
    );
  }

  // --- SINGLE COLUMN TEMPLATE LOGIC ---
  return (
    <div className="space-y-4 print:space-y-0 font-body">
       {pagesToRender.map((page, pageIndex) => (
        <Page key={pageIndex} className={t.container}>
            {pageIndex === 0 && (
                <header className={cn(t.header, 'break-words')}>
                    <h1 className={t.headerName}>{personalInfo.name}</h1>
                     <div className={t.contactInfo}>
                        {personalInfo.email && <a href={`mailto:${personalInfo.email}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity"><Mail className="w-4 h-4" /><span>{personalInfo.email}</span></a>}
                        {personalInfo.phone && <a href={`tel:${personalInfo.phone}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity"><Phone className="w-4 h-4" /><span>{personalInfo.phone}</span></a>}
                        {personalInfo.address && <p className="flex items-center gap-2"><MapPin className="w-4 h-4" /><span>{personalInfo.address}</span></p>}
                    </div>
                </header>
            )}
            <main className="break-words">
                {page.summary && personalInfo.summary && (
                    <section id="summary" className="mb-8">
                        <h2 className={t.sectionTitle}>Summary</h2>
                        <p className={t.sectionContent}>{personalInfo.summary}</p>
                    </section>
                )}
                {page.experience.length > 0 && <section className="mb-8">
                    <h2 className={t.sectionTitle}>Work Experience {pageIndex > 0 && "(Continued)"}</h2>
                    <div className="space-y-6">{page.experience.map(renderExperience)}</div>
                </section>}
                {page.education.length > 0 && <section className="mb-8">
                    <h2 className={t.sectionTitle}>Education</h2>
                    <div className="space-y-4">{page.education.map(renderEducation)}</div>
                </section>}
                {page.projects.length > 0 && <section className="mb-8">
                    <h2 className={t.sectionTitle}>Projects</h2>
                    <div className="space-y-6">{page.projects.map(renderProjects)}</div>
                </section>}
                {page.skills && skills.items.length > 0 && <section>
                    <h2 className={t.sectionTitle}>Skills</h2>
                    {renderSkills(skills.items, false)}
                </section>}
            </main>
        </Page>
       ))}
    </div>
  );
}
