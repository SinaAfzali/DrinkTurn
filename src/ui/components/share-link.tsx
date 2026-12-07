"use client";

import { useState } from "react";
import { Button } from "./button";
import { TextField } from "./text-field";
import { t } from "../locales";
import { copyTextToClipboard } from "../clipboard";

type ShareLinkProps = {
  url: string;
};

export function ShareLink({ url }: ShareLinkProps) {
  const [copied, setCopied] = useState(false);
  const [showFallback, setShowFallback] = useState(false);

  async function copyUrl() {
    const succeeded = await copyTextToClipboard(url);
    setCopied(succeeded);
    setShowFallback(!succeeded);
  }

  return (
    <div className="share-link">
      <a
        className="share-link__url"
        href={url}
        rel="noreferrer"
        target="_blank"
      >
        {url}
      </a>
      <Button onClick={copyUrl} variant="secondary">
        {t("miniApp.setup.copy")}
      </Button>
      {copied ? <p role="status">{t("miniApp.setup.copied")}</p> : null}
      {showFallback ? (
        <TextField
          autoComplete="off"
          autoFocus
          label={t("miniApp.setup.copyFallback")}
          onFocus={(event) => event.currentTarget.select()}
          readOnly
          type="url"
          value={url}
        />
      ) : null}
    </div>
  );
}
