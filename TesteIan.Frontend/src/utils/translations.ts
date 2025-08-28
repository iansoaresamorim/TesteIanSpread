/**
 * Função para traduzir mensagens de erro da API para português
 */
export const translateErrorMessage = (message: string): string => {
  const translations: { [key: string]: string } = {
    // Mensagens de exclusão
    'Cannot delete author because they have associated books': 'Não é possível excluir o autor pois existem livros associados a ele',
    'Cannot delete genre because they have associated books': 'Não é possível excluir o gênero pois existem livros associados a ele',
    'Cannot delete book because it is referenced by other entities': 'Não é possível excluir o livro pois ele está sendo referenciado por outras entidades',
    
    // Códigos de status HTTP
    'Bad Request': 'Requisição inválida',
    'Internal Server Error': 'Erro interno do servidor',
    'Not Found': 'Não encontrado',
    'Unauthorized': 'Não autorizado',
    'Forbidden': 'Acesso negado',
    'Conflict': 'Conflito de dados',
    'Unprocessable Entity': 'Dados inválidos',
    
    // Mensagens de validação comuns
    'Required field': 'Campo obrigatório',
    'Invalid email format': 'Formato de email inválido',
    'Password too weak': 'Senha muito fraca',
    'Passwords do not match': 'As senhas não coincidem',
    
    // Mensagens de rede
    'Network Error': 'Erro de conexão',
    'Request timeout': 'Tempo limite da requisição excedido',
    'Connection refused': 'Conexão recusada pelo servidor'
  };

  // Se a mensagem não estiver no dicionário, retorna a mensagem original
  return translations[message] || message;
};

/**
 * Função para traduzir múltiplas mensagens de erro
 */
export const translateErrorMessages = (messages: string[]): string[] => {
  return messages.map(message => translateErrorMessage(message));
};
