import TabHeader from './TabHeader'

export default function ComingSoon({ title, subtitle, Icon, text }) {
  return (
    <>
      <TabHeader title={title} subtitle={subtitle}>
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#7B3FF2] via-[#A66CFF] to-[#F06BA8] text-white shadow-xl rotate-6">
          <Icon size={34} />
        </div>
      </TabHeader>

      <div className="-mt-6 relative rounded-t-[2rem] bg-white px-6 pt-8 pb-8 text-center">
        <span className="inline-block rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-[#7B3FF2]">
          Coming soon
        </span>
        <p className="mt-4 text-sm text-gray-600">{text}</p>
      </div>
    </>
  )
}