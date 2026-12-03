import { Document, Link, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import type { PublicFit } from "@/lib/agent";
import { achievements, education, experience, papers, profile, projects, skillGroups } from "@/lib/knowledge";

// ATS-friendly: single column, real text, standard headings, Helvetica. Lime used only as a thin accent.
const LIME = "#8fb800";
const INK = "#111111";
const MUTED = "#555555";

const s = StyleSheet.create({
  page: { paddingVertical: 26, paddingHorizontal: 36, fontFamily: "Helvetica", fontSize: 9, color: INK, lineHeight: 1.3 },
  name: { fontSize: 20, fontFamily: "Helvetica-Bold", letterSpacing: -0.3, lineHeight: 1.2, marginBottom: 2 },
  contact: { marginTop: 3, color: MUTED, fontSize: 8.8 },
  bar: { height: 2, width: 46, backgroundColor: LIME, marginTop: 8, marginBottom: 6 },
  tailored: { fontSize: 8, color: MUTED, marginBottom: 2 },
  h: { fontSize: 10, fontFamily: "Helvetica-Bold", textTransform: "uppercase", letterSpacing: 1, marginTop: 8, marginBottom: 3, paddingBottom: 2, borderBottomWidth: 0.7, borderBottomColor: "#d0d0d0" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  rowMain: { flex: 1, paddingRight: 10 },
  rowSide: { flexShrink: 0, color: MUTED, textAlign: "right" },
  bold: { fontFamily: "Helvetica-Bold" },
  meta: { color: MUTED },
  bullet: { flexDirection: "row", marginTop: 1 },
  dot: { width: 9, color: LIME, fontFamily: "Helvetica-Bold" },
  bt: { flex: 1 },
  link: { color: INK, textDecoration: "none" },
});

const B = ({ children }: { children: string }) => (
  <View style={s.bullet}>
    <Text style={s.dot}>•</Text>
    <Text style={s.bt}>{children}</Text>
  </View>
);

function Resume({ fit }: { fit: PublicFit | null }) {
  const terms = (fit?.terms ?? []).map((t) => t.toLowerCase());
  const order = fit?.order ?? projects.map((p) => p.slug);
  const shown = order.map((id) => projects.find((p) => p.slug === id)).filter((p) => p && !p.placeholder).slice(0, 4) as typeof projects;
  const skillScore = (x: string) => (terms.some((t) => t.includes(x.toLowerCase().split(" ")[0]) || x.toLowerCase().includes(t.split(" ")[0])) ? 1 : 0);
  const groups = skillGroups.map((g) => ({ ...g, items: [...g.items].sort((a, b) => skillScore(b) - skillScore(a)) }));
  const aiFirst = fit && /ai|ml|llm|data|research/i.test(fit.role);
  const sortedGroups = aiFirst ? [...groups].sort((a, b) => (b.label === "AI / ML" ? 1 : 0) - (a.label === "AI / ML" ? 1 : 0)) : groups;

  const Research = (
    <View>
      <Text style={s.h}>Research</Text>
      {papers.map((p) => (
        <View key={p.id} style={{ marginBottom: 3 }}>
          <Text style={s.bold}>{p.title}</Text>
          <Text style={s.meta}>
            {p.role} · {p.venue} ({p.year}) · {p.status}
            {p.award ? ` · ${p.award}` : ""}
          </Text>
          <B>{p.finding}</B>
        </View>
      ))}
    </View>
  );

  return (
    <Document title={`${profile.name} – Résumé${fit ? ` (${fit.role})` : ""}`} author={profile.name}>
      <Page size="A4" style={s.page}>
        <Text style={s.name}>{profile.name}</Text>
        <Text style={s.contact}>
          {profile.location} · {profile.email} · <Link style={s.link} src={profile.github}>github.com/Mukassir-Ahmed-Farooqui</Link> ·{" "}
          <Link style={s.link} src={profile.linkedin}>LinkedIn</Link>
        </Text>
        <View style={s.bar} />
        {fit && <Text style={s.tailored}>Tailored for: {fit.role}</Text>}

        <Text style={s.h}>Summary</Text>
        <Text>{profile.summary}</Text>

        {aiFirst && Research}

        <Text style={s.h}>Experience</Text>
        {experience.map((j) => (
          <View key={j.company} style={{ marginBottom: 3 }}>
            <View style={s.row}>
              <Text style={s.rowMain}>
                <Text style={s.bold}>{j.company}</Text> – {j.role}
              </Text>
              <Text style={s.rowSide}>{j.period === "Current" ? "Present" : j.period} · {j.location}</Text>
            </View>
            {j.points.map((pt) => (
              <B key={pt}>{pt}</B>
            ))}
          </View>
        ))}

        <Text style={s.h}>Projects</Text>
        {shown.map((p) => (
          <View key={p.slug} style={{ marginBottom: 3 }}>
            <Text>
              <Text style={s.bold}>{p.name}</Text> – {p.tagline.replace(/\.$/, "")} | <Text style={s.meta}>{p.stack.slice(0, 5).join(", ")}</Text>
            </Text>
            {p.points.slice(0, p.featured ? 3 : 2).map((pt) => (
              <B key={pt}>{pt}</B>
            ))}
          </View>
        ))}

        {!aiFirst && Research}

        <Text style={s.h}>Education</Text>
        {education.map((e) => (
          <View key={e.school} style={[s.row, { marginBottom: 1 }]}>
            <Text style={s.rowMain}>
              <Text style={s.bold}>{e.school}</Text> – {e.degree}, {e.score}
            </Text>
            <Text style={s.rowSide}>{e.period}</Text>
          </View>
        ))}

        <Text style={s.h}>Technical Skills</Text>
        {sortedGroups.map((g) => (
          <Text key={g.label}>
            <Text style={s.bold}>{g.label}: </Text>
            {g.items.join(", ")}
          </Text>
        ))}
        <Text style={{ marginTop: 3 }}>
          <Text style={s.bold}>Achievements: </Text>
          {achievements.join("; ")}
        </Text>
      </Page>
    </Document>
  );
}

export async function buildResume(fit: PublicFit | null): Promise<Blob> {
  return pdf(<Resume fit={fit} />).toBlob();
}
