import { LegalPage } from "../../components/LegalPage";
import { legalInfo } from "../../lib/legal";

export const metadata = { title: "Privacy Policy | EZReply" };

export default function Privacy() {
  const { operator, contact, lastUpdated, days } = legalInfo();
  return (
    <LegalPage title="Privacy Policy" updated={lastUpdated}>
      <p>
        EZReply is a small tool that sends a link by private message when someone comments a certain keyword on a
        Facebook Page post or an Instagram post. This copy of EZReply is run by {operator}. This page explains what
        it does with information.
      </p>

      <h2>What the tool does</h2>
      <ol>
        <li>Meta (Facebook and Instagram) tells this site when a new comment is written on our Page or account.</li>
        <li>The tool checks whether the comment contains one of our keywords.</li>
        <li>If it does, the tool sends that person one private reply with a link, and may post a short public reply such as &quot;Sent. Please check your messages.&quot;</li>
      </ol>

      <h2>What we receive</h2>
      <p>
        The notification from Meta can include the comment ID, the post ID, the text of the comment, and the name or
        ID of the person who wrote it. The tool reads this in memory to check the keyword and send the reply. It
        does not save the comment text, the name or the username.
      </p>

      <h2>What we store</h2>
      <ul>
        <li>
          <strong>Comment IDs.</strong> We keep a comment ID in a small Redis database for {days} days so the same
          comment never gets a second message. A comment ID is a number made by Meta. It does not contain a name or a message.
        </li>
        <li>
          <strong>Counters.</strong> A count of failed attempts for a comment ID (also kept for {days} days) and a
          count of messages sent in the current hour (kept for about one hour). These counters keep us under
          Meta&apos;s sending limits.
        </li>
        <li>
          <strong>Log lines.</strong> Our server logs record only technical facts: the platform, the comment ID, the
          post ID, which keyword rule matched and what happened (for example sent, duplicate or failed). We do not
          log names, usernames, comment text or access tokens.
        </li>
      </ul>
      <p>
        Our hosting provider (Vercel) and database provider (Upstash) may also keep ordinary technical records, such as
        request times and addresses, under their own policies. Meta handles your comments and messages under its own
        policies.
      </p>

      <h2>What we do not do</h2>
      <ul>
        <li>We do not sell your information.</li>
        <li>We do not share your information with anyone, except the services needed to run the tool (Meta, Vercel and Upstash).</li>
        <li>We do not build profiles, send ads, or send you anything other than the one reply you asked for.</li>
        <li>We do not collect names, email addresses, phone numbers or any other personal details.</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        Stored comment IDs and counters delete themselves automatically within {days} days. Nothing else is stored.
      </p>

      <h2>Your choices</h2>
      <p>
        You can stop receiving messages by not commenting our keywords. To ask us about or remove anything, see{" "}
        <a href="/data-deletion">Data deletion</a> or write to <a href={`mailto:${contact}`}>{contact}</a>.
      </p>

      <h2>Children</h2>
      <p>This tool is not meant for children under 13, and we do not knowingly collect information from them.</p>

      <h2>Changes</h2>
      <p>If we change what the tool does, we will update this page and the date at the top.</p>

      <h2>Contact</h2>
      <p>
        {operator}. Email: <a href={`mailto:${contact}`}>{contact}</a>
      </p>
    </LegalPage>
  );
}
