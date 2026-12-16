const responseResult = (res: Response, resolve: (val?: unknown) => void, init: RequestInit) => {
  if (init.method === 'DELETE') {
    resolve();
  }
  return res.json();
};

function b3Fetch(path: string, init: RequestInit): any {
  return new Promise((resolve, reject) => {
    fetch(path, init)
      .then((res: Response) => responseResult(res, resolve, init))
      .then(async (res) => {
        if (res?.code === 500) {
          const data = res?.data || {};
          const message = data.errMsg || res.message || '';
          reject(message);
          return;
        }

        resolve(res);
      })
      .catch((err: Error) => {
        // Chrome may reject fetch before dispatching pagehide in the same navigation.
        // Give the page's read controller a chance to identify that cancellation.
        const { signal } = init;
        if (signal && err instanceof TypeError) {
          window.setTimeout(() => reject(signal.aborted ? signal.reason : err), 0);
          return;
        }
        reject(err);
      });
  });
}
export default b3Fetch;
