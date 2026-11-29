import styled from 'styled-components';

const Text = styled.span`
  display: inline-block;
  max-width: 100%;
  transform-origin: 50% 55%;
`;

export const LanguageText = ({ children }: { children: string }) => (
  <Text data-language-text="true">{children}</Text>
);
