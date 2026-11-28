export default function Home() {
  return (
    <main>
      <h1>EZReply is running</h1>
      <p>
        This site has no public tools. Meta sends comment notifications to <code>/api/webhook</code>. To check your
        setup, open <code>/api/health</code>.
      </p>
      <p>
        <a href="/privacy">Privacy Policy</a> | <a href="/terms">Terms of Service</a> |{" "}
        <a href="/data-deletion">Data deletion</a>
      </p>
    </main>
  );
}
