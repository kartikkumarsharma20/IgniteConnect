import { ExternalLink, Github, Globe, Linkedin, FileText } from 'lucide-react';

function isValidHttpUrl(value) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export default function ProjectLinksPanel({ project }) {
  const links = [
    { label: 'GitHub Repository', url: project.githubUrl, icon: Github },
    { label: 'Live Demo', url: project.liveUrl, icon: Globe },
    { label: 'LinkedIn Post / Project', url: project.linkedinUrl, icon: Linkedin },
    { label: 'Documentation', url: project.docsUrl, icon: FileText },
  ].filter((item) => isValidHttpUrl(item.url));

  return (
    <div className="card">
      <h3 className="text-sm font-bold text-[#21152D]">Project Links</h3>
      {links.length === 0 ? (
        <p className="mt-2 text-xs text-[#756B80]">
          No repository or demo URLs added yet.
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-lg border border-purple-100 bg-[#FAF8FD] px-3 py-2 text-xs font-semibold text-[#6415A8] transition hover:bg-[#F3EAFE]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#F47A12]" />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
