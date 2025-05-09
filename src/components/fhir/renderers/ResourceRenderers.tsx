
import React from 'react';

// Render Patient resource
export const renderPatient = (patient: any) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">
        {patient.name?.[0]?.given?.join(' ')} {patient.name?.[0]?.family}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Gender</p>
          <p className="capitalize">{patient.gender || 'Unknown'}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Birth Date</p>
          <p>{patient.birthDate || 'Unknown'}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Status</p>
          <p>{patient.active ? 'Active' : 'Inactive'}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">MRN</p>
          <p>{patient.identifier?.[0]?.value || 'Unknown'}</p>
        </div>
      </div>
    </div>
  );
};

// Render Condition resource
export const renderCondition = (condition: any) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">
        {condition.code?.text || 'Unknown Condition'}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Status</p>
          <p className="capitalize">{condition.clinicalStatus?.coding?.[0]?.display || 'Unknown'}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Code</p>
          <p>{condition.code?.coding?.[0]?.code || 'Unknown'}</p>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-muted-foreground">Subject</p>
        <p>{condition.subject?.reference || 'Unknown'}</p>
      </div>
    </div>
  );
};

// Render Observation resource
export const renderObservation = (observation: any) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold">
        {observation.code?.coding?.[0]?.display || 'Unknown Observation'}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Status</p>
          <p className="capitalize">{observation.status || 'Unknown'}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Value</p>
          <p className="text-lg">
            {observation.valueQuantity?.value} {observation.valueQuantity?.unit}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Code</p>
          <p>{observation.code?.coding?.[0]?.code || 'Unknown'}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">System</p>
          <p className="truncate text-xs">{observation.code?.coding?.[0]?.system || 'Unknown'}</p>
        </div>
      </div>
    </div>
  );
};

// Render any resource by type
export const renderResourceByType = (resource: any) => {
  switch (resource.resourceType) {
    case 'Patient':
      return renderPatient(resource);
    case 'Condition':
      return renderCondition(resource);
    case 'Observation':
      return renderObservation(resource);
    default:
      return (
        <div className="space-y-4">
          <div className="text-lg font-bold mb-2">{resource.resourceType} Resource</div>
          <p className="text-sm text-muted-foreground">ID: {resource.id}</p>
          <pre className="bg-slate-100 dark:bg-slate-800 p-2 rounded-md overflow-auto text-xs font-mono">
            {JSON.stringify(resource, null, 2)}
          </pre>
        </div>
      );
  }
};
