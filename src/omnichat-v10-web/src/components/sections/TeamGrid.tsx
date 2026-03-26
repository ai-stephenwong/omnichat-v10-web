'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';

interface TeamMember {
  name: string;
  role: string;
  photo?: string;
  bio?: string;
  linkedin?: string;
}

interface TeamGridProps {
  data: Record<string, unknown>;
}

export function TeamGrid({ data }: TeamGridProps) {
  const title = data.title as string | undefined;
  const subtitle = data.subtitle as string | undefined;
  const members = (data.members as TeamMember[]) || [];

  if (members.length === 0) return null;

  return (
    <section className="section-padding bg-surface" aria-labelledby={title ? 'team-title' : undefined}>
      <div className="container-page">
        {title && (
          <div className="mb-12 text-center">
            <h2 id="team-title" className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
            {subtitle && <p className="mt-4 text-lg text-foreground-muted">{subtitle}</p>}
          </div>
        )}

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {members.map((member, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="text-center"
            >
              {member.photo ? (
                <Image
                  src={member.photo}
                  alt={member.name}
                  width={128}
                  height={128}
                  className="mx-auto h-32 w-32 rounded-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full bg-brand-primary/10 text-3xl font-bold text-brand-primary" aria-hidden="true">
                  {member.name.charAt(0)}
                </div>
              )}
              <h3 className="mt-4 text-base font-semibold text-foreground">{member.name}</h3>
              <p className="text-sm text-foreground-muted">{member.role}</p>
              {member.bio && <p className="mt-2 text-sm text-foreground-muted">{member.bio}</p>}
              {member.linkedin && (
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm text-brand-primary hover:text-brand-primary-dark"
                  aria-label={`${member.name} on LinkedIn`}
                >
                  LinkedIn
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
