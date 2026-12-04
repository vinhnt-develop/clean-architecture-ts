interface RuntimeResource {
  check(): Promise<void>;
  close(): Promise<void> | void;
}

interface NamedRuntimeResource {
  readonly name: string;
  readonly resource: RuntimeResource;
}

export class RuntimeResources {
  constructor(private readonly resources: readonly NamedRuntimeResource[]) {}

  check(): Promise<string[]> {
    return Promise.all(
      this.resources.map(async ({ name, resource }) => {
        try {
          await resource.check();
        } catch (cause) {
          throw new Error(`${name} check failed`, { cause });
        }
        return name;
      }),
    );
  }

  async close(): Promise<void> {
    const results = await Promise.allSettled(
      this.resources.map(async ({ resource }) => resource.close()),
    );
    const errors = results.flatMap((result) =>
      result.status === "rejected" ? [result.reason] : [],
    );
    if (errors.length)
      throw new AggregateError(errors, "Runtime resources failed to close");
  }
}
