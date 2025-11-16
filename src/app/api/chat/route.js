export async function POST(req) {
  try {
    const formData = await req.formData();
    const text = formData.get("text");
    const picture = formData.get("picture");

    const backendFormData = new FormData();
    backendFormData.append("text", text);
    backendFormData.append("picture", picture);

    const response = await fetch("http://cabinet-nursery-anti-kind.trycloudflare.com/process", {
      method: "POST",
      body: backendFormData,
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: "Python backend error" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
