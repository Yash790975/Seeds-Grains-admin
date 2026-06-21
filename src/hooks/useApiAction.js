// src/hooks/useApiAction.js
// Wraps a single async API call (create/update/delete/changeStatus) with
// a `submitting` flag and standardized success/error handling, so modals
// and forms don't repeat try/catch/finally boilerplate.

import { useState } from "react";
import toast from "react-hot-toast";

/**
 * useApiAction(actionFn)
 *
 * const { run, submitting } = useApiAction((data) => ProductsAPI.create(data));
 * await run(formData, { successMessage: 'Product created', onSuccess: () => closeModal() });
 */
export const useApiAction = (actionFn) => {
  const [submitting, setSubmitting] = useState(false);

  const run = async (...args) => {
    // Last arg can optionally be an options object: { successMessage, onSuccess, onError, silent }
    let options = {};
    const last = args[args.length - 1];
    if (last && typeof last === "object" && "__options" in last) {
      options = last;
      args = args.slice(0, -1);
    }

    setSubmitting(true);
    try {
      const response = await actionFn(...args);
      if (response?.success) {
        if (!options.silent) {
          toast.success(options.successMessage || response.message || "Success");
        }
        options.onSuccess?.(response);
        return response;
      }
      const message = response?.message || "Something went wrong";
      toast.error(message);
      options.onError?.(message);
      return null;
    } catch (error) {
      const message = error.message || "Something went wrong";
      toast.error(message);
      options.onError?.(message);
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  return { run, submitting };
};

export default useApiAction;
