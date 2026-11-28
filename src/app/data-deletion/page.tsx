import { LegalPage } from "../../components/LegalPage";
import { legalInfo } from "../../lib/legal";

export const metadata = { title: "Data Deletion | EZReply" };

export default function DataDeletion() {
  const { operator, contact, lastUpdated, days } = legalInfo();
  return (
    <LegalPage title="Data Deletion Instructions" updated={lastUpdated}>
      <p>
        This copy of EZReply is run by {operator}. It stores very little, and what it stores deletes itself. Here is
        how that works and how to ask for removal sooner.
      </p>

      <h2>What is stored</h2>
      <p>
        Only comment IDs (numbers made by Meta) and simple counters. We do not store your name, username, profile
        details, comment text or messages. See the <a href="/privacy">Privacy Policy</a> for the full list.
      </p>

      <h2>Automatic deletion</h2>
      <p>
        Comment IDs and counters are deleted automatically within {days} days of your comment. You do not need to do
        anything.
      </p>

      <h2>Ask us to delete it sooner</h2>
      <ol>
        <li>
          Send an email to <a href={`mailto:${contact}`}>{contact}</a> with the subject &quot;EZReply data deletion&quot;.
        </li>
        <li>
          In the email, include a link to your comment or the comment ID, and say which Facebook Page or Instagram
          account it was on. This lets us find the right entry, because we do not store names.
        </li>
        <li>We will delete the matching entry and reply to confirm. We aim to do this within 30 days.</li>
      </ol>

      <h2>Remove the app from your Facebook account</h2>
      <p>
        If you connected this app to your own Facebook account, you can remove it at any time: open Facebook, go to
        Settings, then Apps and Websites, find EZReply, and choose Remove. This stops the app from receiving anything
        from your account.
      </p>

      <h2>Contact</h2>
      <p>
        {operator}. Email: <a href={`mailto:${contact}`}>{contact}</a>
      </p>
    </LegalPage>
  );
}
