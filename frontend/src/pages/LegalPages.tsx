export function PrivacyPage() {
  return (
    <article className="border border-line bg-stone p-6 md:p-8 space-y-4">
      <h1 className="text-xl font-semibold text-ink">Student Data Privacy Notice</h1>
      <p className="text-sm text-graphite leading-relaxed">
        Information and files submitted through these class forms are transmitted to the instructor&apos;s
        local machine via an encrypted tunnel and stored in local CSV files and upload folders on the
        instructor&apos;s device. Data is used strictly for classroom administration, attendance,
        assignments, or academic records.
      </p>
      <p className="text-sm text-graphite leading-relaxed">
        Data is retained only for the duration of the course or academic requirement unless otherwise
        instructed by the course coordinator.
      </p>
    </article>
  );
}

export function TermsPage() {
  return (
    <article className="border border-line bg-stone p-6 md:p-8 space-y-4">
      <h1 className="text-xl font-semibold text-ink">Terms of Use</h1>
      <p className="text-sm text-graphite leading-relaxed">
        This form portal is provided for authorized academic information collection. Students must
        submit accurate information and upload only permitted file formats relevant to the prompt.
      </p>
      <p className="text-sm text-graphite leading-relaxed">
        Automated flooding, unauthorized access attempts, or upload of harmful files is prohibited.
      </p>
    </article>
  );
}