import { MilestoneStreet } from '../components/MilestoneStreet'
import { PageHeader, Section } from '../components/Section'
import { allMilestones } from '../data/site'

export function Milestones() {
  return (
    <>
      <PageHeader title="Milestones" intro="The project's milestones, from inception to transition phase." />
      <Section>
        <MilestoneStreet milestones={allMilestones} />
      </Section>
    </>
  )
}
