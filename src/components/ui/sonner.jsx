import React from "react";
import { Toaster as Sonner } from "sonner";
import { IconCircleCheck, IconInfoCircle, IconAlertTriangle, IconAlertOctagon, IconLoader } from "@tabler/icons-react"

const Toaster = ({
  theme = "system",
  ...props
}) => {
  return (
    <Sonner
      theme={theme}
      className="toaster group"
      icons={{
        success: (
          <IconCircleCheck className="h-4 w-4" />
        ),
        info: (
          <IconInfoCircle className="h-4 w-4" />
        ),
        warning: (
          <IconAlertTriangle className="h-4 w-4" />
        ),
        error: (
          <IconAlertOctagon className="h-4 w-4" />
        ),
        loading: (
          <IconLoader className="h-4 w-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--paper-2)",
          "--normal-text": "var(--ink)",
          "--normal-border": "rgba(34, 39, 43, 0.15)",
          "--border-radius": "3px"
        }
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props} />
  );
}

export { Toaster }
