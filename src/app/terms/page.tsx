import { LegalPage } from "../../components/LegalPage";
import { legalInfo } from "../../lib/legal";

export const metadata = { title: "Terms of Service | EZReply" };

export default function Terms() {
  const { operator, contact, lastUpdated } = legalInfo();
  return (
    <LegalPage title="Terms of Service" updated={lastUpdated}>
      <p>
        These terms cover your use of this copy of EZReply, which is run by {operator}. By commenting a keyword on our
        posts, or by using this site, you agree to them.
      </p>

      <h2>What the service is</h2>
      <p>
        EZReply is a free tool. When you comment a keyword on one of our Facebook or Instagram posts, it sends you one
        private message with a link. It is meant only for that purpose.
      </p>

      <h2>What you agree to</h2>
      <ul>
        <li>Use the service only through normal comments on our posts.</li>
        <li>Do not try to break, overload or misuse the service.</li>
        <li>Follow the rules of Meta, Facebook and Instagram.</li>
      </ul>

      <h2>No promises</h2>
      <p>
        The service is provided as it is, with no promise that it will always work, be on time or be free of mistakes.
        A message may not arrive, for example because of Meta limits, privacy settings or an outage. To the extent the
        law allows, we are not responsible for any loss from using or not being able to use the service.
      </p>

      <h2>Links we send</h2>
      <p>
        The links we send point to free, open source projects. Websites you reach through a link are not run by this
        service and have their own terms.
      </p>

      <h2>Your information</h2>
      <p>
        See our <a href="/privacy">Privacy Policy</a> for what the tool receives and stores. To remove anything, see{" "}
        <a href="/data-deletion">Data deletion</a>.
      </p>

      <h2>Open source</h2>
      <p>
        The EZReply software is released under the MIT license. These terms apply to this running service, not to the
        software code.
      </p>

      <h2>Changes and stopping</h2>
      <p>
        We may change or stop the service at any time and may update these terms. The date at the top shows the latest
        version.
      </p>

      <h2>Contact</h2>
      <p>
        {operator}. Email: <a href={`mailto:${contact}`}>{contact}</a>
      </p>
    </LegalPage>
  );
}
