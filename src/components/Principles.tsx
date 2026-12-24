import SectionLabel from "./SectionLabel"

const principles = [
  {
    number: "01",
    title: "Jujur pada masalah",
    text: "Saya tidak menjanjikan solusi sebelum memahami konteks. Batasan, asumsi, dan risiko disampaikan sejak awal.",
  },
  {
    number: "02",
    title: "Terbuka dalam proses",
    text: "Scope, keputusan, biaya, dan progres dibuat terlihat. Tidak ada hidden fee atau jargon untuk menutupi ketidakpastian.",
  },
  {
    number: "03",
    title: "Tuntas pada detail",
    text: "Ihsan berarti mengerjakan dengan kualitas terbaik yang relevan—bukan menambah fitur, tetapi menjaga manfaatnya bertahan.",
  },
]

export default function Principles() {
  return (
    <section className="principles" id="prinsip">
      <div className="section principles-inner">
        <div className="principles-heading">
          <SectionLabel light>03 / PRINSIP KERJA</SectionLabel>
          <h2>
            Kepercayaan dibangun lewat
            <br />
            cara kerja yang <span>terlihat.</span>
          </h2>
          <p>
            Nilai Siddiq dan Ihsan saya terjemahkan menjadi praktik profesional
            yang relevan bagi setiap tim, budaya, dan skala proyek.
          </p>
        </div>
        <div className="principle-list">
          {principles.map((principle) => (
            <div className="principle-item" key={principle.number}>
              <span>{principle.number}</span>
              <div>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
