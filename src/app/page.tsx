export default function Home() {
  return (
    <main>
      <h1>EZReply is running</h1>
      <p>
        This site has no public pages. Meta sends comment notifications to <code>/api/webhook</code>. To check your
        setup, open <code>/api/health</code>.
      </p>
    </main>
  );
}
