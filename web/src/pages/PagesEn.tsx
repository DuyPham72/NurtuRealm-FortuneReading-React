// The English "Method" and "On reliability" pages (the Vietnamese ones in Pages.tsx are also prerendered).
import { Sources } from './Sources';
import { CheckTable, Rule, Study } from './Figures';
import { Fold } from '../components/Readings';

export function MethodPageEn() {
  return (
    <main className="page">
      <article className="prose">
        <h1>Method</h1>
        <p>NurtuRealm calculates everything in your browser by fixed rules: the same birth details always give the same result. Each system’s tab has a “How it is calculated” box naming the rules used for your chart.</p>

        <h2>Time and the lunar calendar</h2>
        <p>The lunar calendar follows Hồ Ngọc Đức’s rules. Birth times use the time zone Vietnam had in each period.</p>
        <Fold title="Detailed rules">
        <ul>
          <li>The lunar calendar follows Hồ Ngọc Đức’s rules: a month starts on the day of the new moon; month 11 holds the winter solstice; in a 13-month year the first month without a principal solar term is the leap month. New moons and solar terms come from the astronomy-engine library, so the calendar holds for any year from 1800 to 2300.</li>
          <li>Vietnam has used the 105°E meridian (UTC+7) since 1968; before that, and in the South until June 1975, the lunar calendar ran on UTC+8. So Tết 1968 fell on 29 January in the North and 30 January in the South. You can choose the calendar in the advanced options.</li>
          <li>Local time in Vietnam follows the IANA time zone database (tzdb): the South used UTC+8 from 1960 to 13 June 1975; the North used UTC+7 from October 1954. Births in Vietnam between 1945 and 1975 get a warning to check; near the 17th parallel (1954–1975) the app also asks you to choose North or South.</li>
          <li>True solar time (off by default) = local time + longitude correction + equation of time. The hour 23:00–23:59 counts as the next day by default.</li>
        </ul>
        </Fold>

        <h2>What we checked against</h2>
        <CheckTable />

        <h2>Natal chart</h2>
        <p>Tropical zodiac; planet positions come from astronomy-engine.</p>
        <Fold title="Detailed rules">
          <ul>
            <li>Tropical zodiac, geocentric, apparent positions.</li>
            <li>Planets come from astronomy-engine; tested against the Swiss Ephemeris on 17 charts, the largest difference is under 0.3′ (the Moon 0.06′).</li>
            <li>Ascendant, Midheaven and Placidus houses are computed directly; above about 66° latitude Placidus is undefined, so Whole Sign is used.</li>
            <li>Dignities (domicile, exaltation, detriment, fall) follow the classical table for the seven traditional planets; Uranus, Neptune and Pluto only have domicile and detriment by modern rulership.</li>
            <li>House rulers list both the classical and the modern ruler.</li>
          </ul>
        </Fold>

        <h2>Purple Star (Tử Vi)</h2>
        <p>The Vietnamese school, after the open-source project lasotuvi, with three corrections against the verses.</p>
        <Fold title="Detailed rules">
          <ul>
            <li>The Vietnamese school.</li>
            <li>The star-placing rules were ported from the open-source project lasotuvi (after Thiên Lương), with three corrections against the verses (Thai and Dưỡng, Hỏa Linh in Tỵ Dậu Sửu years, Phá Toái), then checked star by star against 40 charts from tuvi.cohoc.net.</li>
            <li>Points where schools differ are options: the Four Transformations of Canh and Nhâm years, the placing of Khôi Việt, and leap months.</li>
            <li>The input lunar calendar is always the Vietnamese one.</li>
            <li>The stems of the 12 palaces follow Ngũ Hổ Độn; the annual chart holds Lưu Thái Tuế, Lưu Lộc Tồn, Lưu Kình Dương, Lưu Đà La, Lưu Thiên Mã and the annual Four Transformations by the year stem.</li>
            <li>Palace stems and annual stars match iztro on 399 charts.</li>
          </ul>
        </Fold>

        <h2>BaZi</h2>
        <p>The Tử Bình school. The element count, the strong/weak score and the suggested balancing elements are NurtuRealm’s simplification, not taken from one classical book.</p>
        <Fold title="Detailed rules">
          <ul>
            <li>The Tử Bình school (Four Pillars).</li>
            <li>The year pillar turns at Lập Xuân (the start of spring) and the month pillar at the first solar term of each month, by the absolute astronomical moment from astronomy-engine.</li>
            <li>Day and hour pillars follow the local time of the birthplace.</li>
            <li>The hidden-stem table and the start of the luck pillars (3 days = 1 year) follow the open-source lunar-javascript.</li>
            <li>On 1,320 charts (random 1901–2099, close to solar-term changes and around midnight), pillars, ten gods, hidden stems and luck pillars match lunar-javascript and tyme4py; year and month pillars match the Sun’s position computed independently with PyEphem.</li>
            <li>Life stages, void branches, stem combinations, six combinations, clashes and harms match tyme4py and lunar-javascript; three-way combinations, seasonal combinations, punishments and breaks follow the classical tables.</li>
            <li>The element count, the strong/weak score and the suggested balancing elements are NurtuRealm’s simplification, not taken from one classical book, and are spelled out in the “How it is calculated” box; schools score these differently.</li>
          </ul>
        </Fold>

        <h2>Numerology</h2>
        <p>The Pythagorean system (A=1 … I=9); Vietnamese names lose their accents.</p>
        <Fold title="Detailed rules">
          <ul>
            <li>The Pythagorean system (A=1 … I=9).</li>
            <li>Vietnamese names lose their accents and đ becomes d.</li>
            <li>The life path adds every digit of the birth date; vowels follow Vietnamese (a, ă, â, e, ê, i, o, ô, ơ, u, ư, y; after removing accents A, E, I, O, U, Y), so Y is always a vowel, as in DUY, NGUYỄN, THÙY; the other letters are consonants.</li>
            <li>For the name numbers, each part of the name is added and reduced to one digit before the parts are added; the master numbers 11, 22, 33 are kept only in the final sum.</li>
            <li>Attitude is birth day plus month, reduced to 1–9; maturity is life path plus expression, one digit each.</li>
            <li>When the Life path, Expression, Soul urge, Personality or Birthday number passes through 13, 14, 16 or 19, NurtuRealm writes it as 19/1 and names the karmic debt.</li>
            <li>Every number shows all its steps.</li>
            <li>The name chart puts each letter in the cell of its value; the combined chart joins birth date and name.</li>
            <li>Four pinnacles: month + day, day + year, pinnacle 1 + pinnacle 2, month + year (each part one digit); the first ends at 36 minus the life path, each later one lasts 9 years; the four challenges subtract the same pairs.</li>
            <li>The balance number adds the initials; the hidden passion is the digit that appears most in the name.</li>
            <li>The life path method and the letter Y can be changed under “Options for practitioners”.</li>
          </ul>
        </Fold>

        <h2>Destiny Matrix</h2>
        <p>The method developed by Natalia Ladini: every point follows from the birth day, month and the digit sum of the year by addition, and any value above 22 has its digits added until it is 22 or less. Every point, including the love and money lines, the chakra table and the age cycle, was checked against 13 charts from bandosao.me.</p>

        <h2>Readings</h2>
        <p>The reading texts were written new for NurtuRealm and tied to each result by fixed rules; no artificial intelligence runs in the app. The Overview tab marks systems as “agreeing” when at least three of them share the same short label set by the writers, and it gives no scores.</p>

        <h2>Sources and licences</h2>
        <ul className="src">
          <li>Lunar calendar algorithm: Hồ Ngọc Đức. Astronomy: astronomy-engine (Don Cross, MIT).</li>
          <li>Testing: Swiss Ephemeris (development only, not distributed), lunar-javascript (6tail, MIT), iztro (MIT), lasotuvi (doanguyen, MIT); reference charts from tuvi.cohoc.net and bandosao.me (made-up birth dates).</li>
          <li>Place names: GeoNames, CC BY 4.0. Time zones: the IANA tz database.</li>
          <li><a href="https://nurturealm.vercel.app/third-party-notices.txt" target="_blank" rel="noopener noreferrer">Full licence texts of the code, fonts and pictures used</a>.</li>
        </ul>
      </article>
    </main>
  );
}

export function ReliabilityPageEn() {
  return (
    <main className="page">
      <article className="prose">
        <h1>On reliability</h1>
        <p>Astrology, Purple Star, BaZi, numerology and the Destiny Matrix are cultural traditions with a history and meaning for many people. NurtuRealm calculates them exactly by each tradition’s rules. Calculating the rules correctly does not mean these systems can predict personality or the future.</p>

        <h2>What research says</h2>
        <ul>
          <li>In 1985 Shawn Carlson ran a double-blind experiment published in <i>Nature</i>: astrologers could not match birth charts to the right personality profiles better than chance.</li>
          <li>Geoffrey Dean and colleagues reviewed hundreds of empirical studies across a century and found no predictive power beyond chance.</li>
          <li>A large study by Hartmann, Reuter and Nyborg (2006) of more than 15,000 people found no link between birth date and personality or intelligence.</li>
          <li>The Barnum or Forer effect (Forer, 1949): people tend to find a general description “very true of me”. So the feeling that something fits is not evidence.</li>
        </ul>

        <h2>How to use NurtuRealm</h2>
        <p>Take the results as a mirror for reflection, a way into a culture, or simply for fun. When several systems “agree”, it is a prompt to think further, not a confirmation.</p>
        <p>NurtuRealm does not diagnose or treat anything. If worry or sadness lasts, gets in the way of daily life, or you feel unable to stop checking your fortune, please talk to a doctor or a mental health professional. If you are in danger, call your local emergency number (115 in Vietnam).</p>

        <h2>Why we leave out negative predictions</h2>
        <p>The short answer: a bad prediction from a birth chart <b>has no evidence behind it</b>, <b>may worry the reader</b>, and <b>gives them nothing useful to do</b>. There may be a cost and we see no benefit, so leaving it out is fairer to the reader.</p>
        <p>This is an ethical choice informed by science, not something science has proved. We found no study showing that frightening predictions cause lasting harm. Below we say what is direct evidence and what is only reasoning from another field.</p>

        <h2>Three sciences that fit together</h2>
        <Fold title="What does each one add?">
        <ul>
          <li><b>Psychology</b> studies how people think, feel and act. It is our main support.</li>
          <li><b>Psychiatry</b> deals with worry or sadness that becomes suffering and needs care. It reminds us to be careful.</li>
          <li><b>Neuroscience</b> studies what happens in the brain and body. It only shows that such an effect is possible, not that horoscopes cause harm.</li>
        </ul>
        </Fold>
        <p>Together they suggest a chain: <b>a prediction → what we expect → what we notice and feel → what we do → the feeling that “it came true”</b>. Each link has its own research, but nobody has tested the whole chain with a horoscope.</p>

        <h2>What can happen when you read a bad prediction</h2>
        <Study n={1} title="Words alone can cause fear"><p>In a laboratory, people who were only <i>told</i> that a signal might come with an electric shock showed a measurable fear response to that signal, without ever feeling a shock (Phelps et al., 2001). With horoscopes, three experiments found that people who read a positive one saw unclear events in a better light and did better on thinking tasks than people who read a negative one (Clobert et al., 2016). This is a short-term effect of the words, not evidence that astrology works.</p></Study>
        <Study n={2} title="A vague worry feels worse than a clear one"><p>In an experiment with 99 young adults, waiting for something unpleasant was more stressful when they did not know when it would come than when they saw a countdown (Hur et al., 2020). One review explains why: when things are unclear, we cannot prepare (Grupe and Nitschke, 2013). “This will be a bad year” is exactly that kind of message: vague, far away, and with nothing to do about it.</p></Study>
        <Study n={3} title="Expecting something can affect the body"><p>In a small experiment, people were told that a pill would make their pain worse. They felt more pain and had more stress hormones, although the pill had no active ingredient (Benedetti et al., 2006). This is called the nocebo effect. The study is only about short-term pain; it does not mean that a bad prediction can make you ill.</p></Study>
        <Study n={4} title="Beliefs can go along with mood and choices"><p>The closest evidence comes from China, where the year of your own zodiac animal is thought to be unlucky. In that year, people spent less and felt less happy although their finances had not changed (Hu et al., 2026), were more pessimistic (Wu et al., 2023) and avoided risk slightly more (Fisman et al., 2023). This is a link, not proof of cause.</p></Study>
        <Study n={5} title="Then we remember the “hits”"><p>When a prediction does not say when it will happen, people remember the events that fit it better than the events that do not (Madey and Gilovich, 1993). So a vague prediction easily seems true, and the worry has one more reason to stay.</p></Study>

        <h2>We cannot see who is reading</h2>
        <p>Most people read a chart for fun and are fine. But an app cannot see its reader, and some readers are going through a hard time:</p>
        <Fold title="What does research say about people in a hard time?">
        <ul>
          <li>People who find it hard to live with not knowing tend to have more symptoms of anxiety and depression (181 studies pooled, McEvoy et al., 2019).</li>
          <li>People with depression or low mood tend to read unclear information more negatively, especially about themselves (87 studies pooled, Everaert et al., 2017). A gloomy line may weigh more on them than we expect; that last step is our own reasoning.</li>
          <li>Doctors described one person who could not stop calling fortune tellers: each call brought short relief, then doubt, then another call, until they were in debt (Grall-Bronnec et al., 2015). This is a single case, not something common.</li>
        </ul>
        <p>Doctors do have to give bad news. But it rests on medical tests, and they are taught to support the patient and make a plan together (Baile et al., 2000). Even when a warning is true, experts advise honesty and careful wording to avoid needless harm (Evers et al., 2018). A line on a birth chart has no test, no support and no plan.</p>
        </Fold>

        <h2>From research to each rule</h2>
        <h3 id="no">What we do not do</h3>
        <ul className="rules" aria-labelledby="no">
          <Rule no title="No predictions of death, illness, accidents, divorce or lost money.">Charts have never been shown to foresee these things, so the prediction would leave only fear.</Rule>
          <Rule no title="No “bad years”.">The belief in a bad year may itself weigh on people, so we do not hand you one without evidence.</Rule>
          <Rule no title="The Health palace in Tử Vi is not read." keep="A chart cannot examine you.">A chart cannot examine you. A false alarm could scare you; false comfort could make you see a doctor too late.</Rule>
          <Rule no title="No “accuracy” figures.">There is no measurement behind such a number, so any figure would be made up.</Rule>
          <Rule no title="No remedies for sale.">Announcing a danger and then selling the cure is making money from fear.</Rule>
        </ul>
        <h3 id="still">What we still do</h3>
        <ul className="rules" aria-labelledby="still">
          <Rule title="Difficulties are named, but as something to practise.">They are questions to think about, not facts about you. If one does not fit, leave it.</Rule>
          <Rule title="Many readings give one small suggestion." keep="Our own suggestions have not been tested.">Nobody can act on “something bad is coming”, but anyone can try one small thing. Planning when and how to act helps people follow through (Sheeran et al., 2024); our own suggestions have not been tested.</Rule>
        </ul>

        <h2>Leaving out bad predictions is not avoiding problems</h2>
        <p>We only leave out <b>threats that have no evidence</b>. Your sadness, conflicts, debts or symptoms are real and deserve attention. People who accept unpleasant feelings without judging themselves tend to have better mental health (Ford et al., 2018). In experiments, pushing feelings down did not help, while looking at the situation from another angle helped somewhat (Webb et al., 2012).</p>
        <Fold title="When is bad news worth hearing, and what about good promises?">
        <p>Bad news is worth hearing when it <b>has evidence</b>, <b>is about you</b> and <b>tells you what to do</b>. A smoke alarm and a medical test do all three. A bad prediction from a birth date does not.</p>
        <p>Good promises must meet the same standard. A chart cannot prove that good things will come, and good fortunes have a downside too: across three experiments taken together, they made men take more risks with money (Tan et al., 2022).</p>
        </Fold>

        <h2>What points the other way, and what is unknown</h2>
        <ul>
          <li>Bad news does not always harm.</li>
          <li>One study found better mental health when a family member was in their “unlucky” zodiac year.</li>
          <li>The brain is not simply “wired for the negative”.</li>
          <li><b>No study has tested NurtuRealm, and we found no similar data from Vietnam.</b></li>
        </ul>
        <Fold title="Read these studies in full">
        <ul>
          <li>Bad news does not always harm. In 18 trials, telling people their genetic risk of a disease did not make them more depressed or anxious (Hollands et al., 2016).</li>
          <li>One study found better mental health when a family member was in their “unlucky” zodiac year, perhaps because the family spent more time together (Dai and Wu, 2025).</li>
          <li>The brain is not simply “wired for the negative”. Pleasant pictures also draw its attention, and a stronger response to unpleasant ones appears only in some conditions (Hilgard et al., 2014). Brain scans have not shown a separate “negative centre” (Lindquist et al., 2016), and an active brain area is not enough to know what someone feels (Poldrack, 2006).</li>
        </ul>
        </Fold>

        <h2>References</h2>
        <Sources />
      </article>
    </main>
  );
}
