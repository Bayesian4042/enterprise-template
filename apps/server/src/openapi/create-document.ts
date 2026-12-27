import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  SwaggerModule,
  type OpenAPIObject,
} from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';

export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('API')
    .setVersion('1.0')
    .build();

  return preferInputSchemaNames(
    cleanupOpenApiDoc(
      SwaggerModule.createDocument(app, config, {
        operationIdFactory: (controllerKey, methodKey) => {
          const area = controllerKey.replace(/Controller$/, '');

          return `${area}_${methodKey}`;
        },
      }),
    ),
  );
}

function preferInputSchemaNames(doc: OpenAPIObject): OpenAPIObject {
  const schemas = { ...doc.components?.schemas };
  const renames = new Map<string, string>();

  for (const name of Object.keys(schemas)) {
    if (!name.endsWith('_Output')) {
      continue;
    }

    const base = name.slice(0, -'_Output'.length);
    const outputRef = `#/components/schemas/${name}`;
    const baseRef = `#/components/schemas/${base}`;

    const schema = schemas[name];

    if (schema && !schemas[base]) {
      schemas[base] = schema;
    }

    delete schemas[name];
    renames.set(outputRef, baseRef);
  }

  const rewritten = rewriteRefs(doc, renames) as OpenAPIObject;

  return {
    ...rewritten,
    components: {
      ...rewritten.components,
      schemas,
    },
  };
}

function rewriteRefs(value: unknown, renames: Map<string, string>): unknown {
  if (Array.isArray(value)) {
    return value.map((entry) => rewriteRefs(entry, renames));
  }

  if (typeof value !== 'object' || value === null) {
    return value;
  }

  const entries = Object.entries(value).map(([key, entry]) => {
    if (key === '$ref' && typeof entry === 'string') {
      return [key, renames.get(entry) ?? entry] as const;
    }

    return [key, rewriteRefs(entry, renames)] as const;
  });

  return Object.fromEntries(entries);
}
