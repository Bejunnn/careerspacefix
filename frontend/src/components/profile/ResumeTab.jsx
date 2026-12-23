import ActiveCvCard from './ActiveCvCard';
import BiodataForm from './BiodataForm';
import ExperienceEditor from './ExperienceEditor';
import SkillsEditor from './SkillsEditor';

export default function ResumeTab({ profile, onChange }) {
  return (
    <div className="space-y-4">
      <ActiveCvCard profile={profile} />
      <BiodataForm profile={profile} onSaved={onChange} />
      <SkillsEditor skills={profile.skills} onChange={onChange} />
      <ExperienceEditor experiences={profile.experiences} onChange={onChange} />
    </div>
  );
}
