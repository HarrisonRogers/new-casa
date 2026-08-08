export function getErrorMessage(error: unknown) {
  if (typeof error === 'string') {
    return error;
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }

  return null;
}

export function getSubmitErrorMessage(error: unknown) {
  if (typeof error === 'object' && error !== null && 'form' in error) {
    return getErrorMessage(error.form);
  }

  return getErrorMessage(error);
}

export function createSubmitErrorMap(error: unknown, fallbackMessage: string) {
  return {
    onSubmit: {
      form: getErrorMessage(error) ?? fallbackMessage,
      fields: {},
    },
  };
}
