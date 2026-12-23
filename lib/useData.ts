"use client";

import { useMemo } from "react";
import { useLocale } from "@/i18n/LocaleContext";
import rawData from "./data.json";

type Locale = "es" | "en";

type LocalizedText = string | Record<Locale, string>;

function getTranslated(field: LocalizedText, locale: Locale): string;
function getTranslated(field: LocalizedText | undefined, locale: Locale): string | undefined;
function getTranslated(field: LocalizedText | undefined, locale: Locale) {
  if (typeof field === "string" || !field) return field;
  return field[locale] || field.en || field.es;
}

export function useData() {
  const { locale } = useLocale();

  // Get all data with translations applied (recomputed only when locale changes)
  return useMemo(() => {
    return {
      ...rawData,
      profile: {
        ...rawData.profile,
        contact: {
          ...rawData.profile.contact,
          location: getTranslated(rawData.profile.contact.location, locale),
        },
        title: getTranslated(rawData.profile.title, locale),
        motto: getTranslated(rawData.profile.motto, locale),
        bio: getTranslated(rawData.profile.bio, locale),
        achievements: rawData.profile.achievements.map((a) =>
          getTranslated(a, locale)
        ),
        availability: {
          ...rawData.profile.availability,
          label: getTranslated(rawData.profile.availability.label, locale),
        },
        cvLastUpdated: getTranslated(rawData.profile.cvLastUpdated, locale),
      },
      experience: rawData.experience.map((exp) => ({
        ...exp,
        roles: exp.roles.map((role) => ({
          ...role,
          role: getTranslated(role.role, locale),
          location: getTranslated(role.location, locale),
          workMode: "workMode" in role ? getTranslated(role.workMode, locale) : undefined,
          description: getTranslated(role.description, locale),
          highlights: role.highlights?.map(item => getTranslated(item, locale)),
          stack: role.stack.map(item => getTranslated(item, locale)),
        })),
      })),
      education: rawData.education.map((edu) => ({
        ...edu,
        degree: getTranslated(edu.degree, locale),
        specialization: getTranslated(edu.specialization, locale),
      })),
      languages: rawData.languages.map((lang) => ({
        ...lang,
        language: getTranslated(lang.language, locale),
        note: getTranslated(lang.note, locale),
      })),
      certifications: rawData.certifications.map((certification) => ({
        ...certification,
        name: getTranslated(certification.name, locale),
      })),
      skills: rawData.skills.map((skill) => ({
        ...skill,
        category: getTranslated(skill.category, locale),
        items: skill.items.map((item) => {
          if (typeof item === "string") return item;
          if ("name" in item) return item;
          return getTranslated(item, locale);
        }),
      })),
      howIThink: rawData.howIThink.map((block) => ({
        ...block,
        title: getTranslated(block.title, locale),
        body: getTranslated(block.body, locale),
      })),
      projects: rawData.projects.map((project) => ({
        ...project,
        client: getTranslated(project.client, locale),
        stack: project.stack.map(item => getTranslated(item, locale)),
        tag: getTranslated(project.tag, locale),
        description: getTranslated(project.description, locale),
        start: typeof project.start === "object" ? getTranslated(project.start, locale) : project.start,
        end: typeof project.end === "object" ? getTranslated(project.end, locale) : project.end,
      })),
      homelab: {
        ...rawData.homelab,
        description: getTranslated(rawData.homelab.description, locale),
      },
    };
  }, [locale]);
}
