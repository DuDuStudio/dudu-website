import { companyCopy } from '../data/companyContent';

const About = ({ lang = 'zh-TW' }) => {
  const copy = companyCopy[lang].about;

  return (
    <section className="sect" id="about">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h2>{copy.heading}</h2>
      <p className="sect__lead">{copy.lead}</p>
      <div className="cols">
        {copy.items.map((item) => (
          <article className="col rv" key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
};

export default About;
