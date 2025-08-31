import { Head } from "$fresh/runtime.ts";

export default function Error404() {
  return (
    <>
      <Head>
        <title>404 - Page not found</title>
      </Head>
      <div class="px-4 py-1 mx-auto bg-[#86efac]">
        <div class="max-w-screen-md mx-auto flex flex-col items-center justify-center">
          <img
            class="my-6"
            src="/logo.svg"
            width="128"
            height="128"
            alt="logoe"
          />
          <h1 class="text-4xl font-bold py-1">404 - Page not found</h1>
          <a className="py-1" href="/" class="underline">BACK</a>
        </div>
      </div>
    </>
  );
}
